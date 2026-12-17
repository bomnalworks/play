// 봄날 숫자 행진 - 화면·입력·소리 (규칙은 logic.js)
//
// 메인 모드는 90초: 1단계부터 전체 90초 카운트다운(js/ninety.js) 안에 단계를 이어 가고,
// 점수(부분 진행 포함)로 90초 리그 순위를 겨룬다. 기존 보통 모드는 연습(순위 제외)으로 남는다.
// 연습 단계와 최고 기록, 모드는 이 브라우저(localStorage)에만 남는다.
import { track, store } from '../../js/browser.js'
import { createSound, bindSoundButton, FANFARE, GO, TIME_UP } from '../../js/sound.js'
import { celebrate, calm } from '../../js/celebrate.js'
import { createShare } from '../../js/share.js'
import { createHall } from '../../js/scores.js'
import { createShell } from '../../js/shell.js'
import { popBadge } from '../../js/fx.js'
import { createNinety, startNinety, pauseNinety, remainingMs, mountNinetyBar } from '../../js/ninety.js'
import { makeT, num } from '../../js/lang.js'
import * as dicts from './strings.js?v=15'
import {
  W, H, ROAD_L, ROAD_R, SQUAD_Y, RANGE, BOSS_RANGE, GUARD_AHEAD, MAX_LEVEL, LAT_SPEED, LUCK_SEC,
  SCORE90, score90, levelSpec, generate, createGame, restart, step, current, killed, gateHit, bossHp, cellAt, prepare, speedOf,
} from './logic.js?v=15'

// 화면 구석에 보이는 판 번호. 고칠 때마다 올리고, index.html 과 import 의 ?v= 도 같이 바꾼다 (캐시를 깨려고)
export const VERSION = 15

// 연습(기존 보통) 모드만 단계를 이어 간다. 90초 모드는 늘 1단계부터 새로 시작한다
const SAVE_KEY = 'bomnal-march-save-v1'
const BEST_KEY = 'bomnal-march-best-v1'
const BEST90_KEY = 'bomnal-march-best90-v1' // 90초 최고 점수 (이 브라우저)
const MODE_KEY = 'bomnal-march-mode-v1'
const SOUND_KEY = 'bomnal-march-sound-v1'
const END_MS = 1400 // 끝나고 이만큼 지나면 결과 화면이 뜨고, 그때부터 눌러서 넘어간다
const AGAIN_MS = 2500
const STEP = 1 / 120 // 놀이는 이 간격으로 잘게 나눠 돌린다
const DRAG = 1.25 // 손가락을 옮긴 거리보다 부대가 조금 더 움직인다 (폰에서 덜 끌어도 되게)

const FONT = 'Pretendard, "Malgun Gothic", sans-serif'
// 봄봄 스타일 밤 행진: 짙은 초록 배경, 테라코타 길, 크림 달·아치 문, 둥근 철모 병사.
// 밝은 화면에서도 같은 밤 장면으로 그린다 (조금 밝게). 공유 그림도 이 색이다
const LIGHT = {
  ground: '#2c4a38', sky: '#22402f', hill: '#33573f', hillFar: '#3d6549', bush: '#274631', tree: '#1f3d2a', treeTop: '#3a6b47',
  road: '#c96f4e', roadDark: '#b85f3f', edge: '#e9dcc0', dash: '#dc9a72', ink: '#faf3e3', soft: '#d8cbb2', cream: '#faf3e3', moon: '#f7ead0',
  good: '#4da96b', goodBg: '#faf3e3', goodInk: '#256b3f', bad: '#d95f43', badBg: '#b84a38', badInk: '#faf3e3',
  luck: '#e8c15f', luckBg: '#8a6420', luckInk: '#fdf3d0', fogBg: '#5a6b5e', fogInk: '#e6dfd2',
  soldier: '#3d7a4c', soldierDark: '#2c5a38', soldierHead: '#f2d5ae', pack: '#356b42', enemy: '#7a4438', barrel: '#a8743c', barrelTop: '#c99a5e',
  castle: '#f3e7cf', castleDark: '#d9c39c', flag: '#c46a4a', bullet: '#f0c060', shade: 'rgba(23, 42, 32, 0.93)', gold: '#e8c15f', line: 'rgba(250, 243, 227, 0.35)',
}
const DARK = {
  ground: '#22402f', sky: '#18301f', hill: '#2a4d36', hillFar: '#33573f', bush: '#1f3d2a', tree: '#18301f', treeTop: '#2f5c3d',
  road: '#bd6545', roadDark: '#a95538', edge: '#e0d0ac', dash: '#d18a62', ink: '#faf3e3', soft: '#cbbfa5', cream: '#faf3e3', moon: '#f7ead0',
  good: '#57b374', goodBg: '#faf3e3', goodInk: '#256b3f', bad: '#e06a4c', badBg: '#a8432f', badInk: '#faf3e3',
  luck: '#e8c15f', luckBg: '#7c5a1c', luckInk: '#fdf3d0', fogBg: '#4c5d50', fogInk: '#e6dfd2',
  soldier: '#478a57', soldierDark: '#31663e', soldierHead: '#f2d5ae', pack: '#3d7a4c', enemy: '#8a5040', barrel: '#b78449', barrelTop: '#d9a868',
  castle: '#f3e7cf', castleDark: '#cdb28a', flag: '#c46a4a', bullet: '#f0c060', shade: 'rgba(16, 34, 24, 0.93)', gold: '#e8c15f', line: 'rgba(250, 243, 227, 0.3)',
}
const isDark = () => document.documentElement.classList.contains('dark')
let LOOK = isDark() ? DARK : LIGHT

const TUNES = {
  up: [[660, 0.05, 0], [990, 0.07, 50]],
  down: [[262, 0.07, 0], [196, 0.09, 60]],
  hit: [[150, 0.06, 0]],
  smash: [[880, 0.04, 0], [1320, 0.06, 40]],
  flip: [[523, 0.04, 0], [784, 0.04, 50], [1047, 0.07, 100]],
  pop: [[1200, 0.02, 0]],
  luck: [[523, 0.05, 0], [659, 0.05, 60], [784, 0.07, 120]],
  go: GO,
  over: TIME_UP,
  clear: FANFARE,
}

const t = makeT(dicts)
const $ = (sel) => document.querySelector(sel)
const canvas = $('#board')
let ctx = canvas.getContext('2d')
const confetti = $('#confetti')
const levelBox = $('#level')
const countBox = $('#count')
const againBtn = $('#again')
const soundBtn = $('#sound')
const statusBox = $('#status')
const askBox = $('#ask')
const askContinue = $('#ask-continue')
const askRestart = $('#ask-restart')
const modeBtns = { '90s': $('#mode-90'), practice: $('#mode-practice') }
const ninetyBox = $('#ninety')
const ninetyBar = mountNinetyBar(ninetyBox)

const Sound = createSound(SOUND_KEY, TUNES)
const share = createShare({ wrap: canvas.parentElement, game: t('봄날 숫자 행진'), path: '/games/march/' })
// 명예의 전당: 90초 리그('90s' 판)만 쓴다. 연습은 순위 제외, 여유모드(+35% 시간)도 글로벌 순위 제외 (scores.js)
const hall = createHall('march')
// 90초 한 판 상태. banked: 중간 보스·성·전멸로 쌓인 점수,
// easy: 여유모드로 시작했거나 도중에 켰으면 true (글로벌 순위 제외), extended: 시간을 늘려 받았는지
let run90 = null
let ninety = createNinety()
let finalScore = 0
let pendingNextAt = 0 // 90초: 단계 통과 뒤 다음 단계로 자동 진행할 때
let pendingRestartAt = 0 // 90초: 전멸 뒤 같은 단계를 다시 시작할 때 (시계는 계속 간다)
// 메인 모드는 90초. 예전 보통·전문가로 저장돼 있던 사람은 90초부터 보고, 고른 모드는 기억한다
let mode = store.read(MODE_KEY, '90s') === 'practice' ? 'practice' : '90s'
let started = false // '눌러서 출발'을 눌렀나
const shell = createShell({
  gameId: 'march',
  onAccessibilityChange: (state) => {
    // 도중에 여유모드를 켜면 남은 시간을 늘려 주되 그 판은 순위에서 뺀다.
    // 켰다 끄는 것으로 늘어난 시간을 순위 기록으로 만들 수는 없다 (run90.easy 가 남는다)
    if (!state.easyMode || mode !== '90s' || !started || !run90 || run90.finished || run90.extended) return
    ninety.durationMs = Math.round(ninety.durationMs * 1.35)
    run90.easy = true
    run90.extended = true
  },
})
const is90 = () => mode === '90s'
// 방문 통계 이벤트 - 90초 모드는 이름에 90 을 넣는다 (march_90_start / march_start …)
const logEvent = (name) => track(is90() ? `march_90_${name}` : `march_${name}`)

const savedLevelOf = () => {
  const v = store.read(SAVE_KEY, null)?.level
  return Number.isInteger(v) && v >= 1 && v <= MAX_LEVEL ? v : 1
}
// 주소에 ?level=20 처럼 붙이면 그 단계부터 새로 시작한다 (해 보기·공유용). 한 번 쓰면 주소에서 level 만 지운다
const params = new URLSearchParams(location.search)
const asked = Number(params.get('level'))
const jumped = Number.isInteger(asked) && asked >= 1 && asked <= MAX_LEVEL
if (params.has('level')) {
  params.delete('level')
  const rest = params.toString()
  history.replaceState(null, '', location.pathname + (rest ? `?${rest}` : '') + location.hash)
}
// 단계 링크(?level=)는 연습 모드로 연다. 90초 모드는 늘 1단계부터라 링크 단계를 받지 않는다
if (jumped) mode = 'practice'
// 저장된 단계보다 낮은 단계 링크는 '체험' - 저장된 단계를 넘어설 때까지 저장하지 않는다
const savedLevel = savedLevelOf()
let trial = jumped && savedLevel > asked
let game = createGame(is90() ? 1 : jumped ? asked : savedLevel, 'normal')
if (is90()) run90 = { banked: 0, easy: false, extended: false, finished: false }

let endAt = 0
let againUntil = 0
let last = 0 // 지난 프레임 시각
let acc = 0
let target = W / 2 // 손가락·자판이 가리키는 부대 자리
let drag = null // { id, px, x }
const keys = new Set()
let fx = [] // 떠오르는 글자·배너 { kind, t0, dur, … }
let sparks = [] // 부서지는 조각 { x, y, vx, vy, t0, dur, color, size, g(중력) }
let shake = { t0: 0, dur: 0, amp: 0 } // 화면 흔들림
let flash = { t0: 0, color: '' } // 화면 가장자리 번쩍임
let born = [] // 부대 그림 k 번째 병사가 나타난 시각 (늘어날 때 하나씩 튀어나온다)
let shownMany = 0 // 지금 그려진 병사 그림 수
let clash = null // 마지막으로 부딪친 셈 { mine, theirs, kind } (진 화면에 보여 준다)
let bump = 0 // 병사 수 글자가 커졌다 작아지는 시각
let snap = false // 공유 그림을 그리는 중 (효과를 남기지 않는다)
let luckSaid = false
let dirty = true

/* ---------- 자리 ---------- */

const screenY = (d) => SQUAD_Y - (d - game.d) // 길 위 거리 d 가 화면에서 놓이는 높이
const luckFrom = () => LUCK_SEC * levelSpec(game.level).speed
const hidden = () => false // 문 숫자는 화면 끝부터 보인다 (전문가 모드는 90초로 대체됐다)

function toLogicalX(clientX) {
  const box = canvas.getBoundingClientRect()
  return ((clientX - box.left) / box.width) * W
}

/* ---------- 놀이 ---------- */

const asking = () => !askBox.hidden
const playing = () => started && !game.won && !game.over && !(is90() && run90?.finished) && !asking()

function proceed() {
  if (asking()) return true
  if (is90() && run90?.finished) {
    // 종료 화면이 뜨기 전 눌린 손(문을 고르려던 것)으로 바로 새 판이 열리지 않게
    if (performance.now() - endAt > END_MS) newRun90()
    return true
  }
  if (game.won || game.over) {
    if (is90()) {
      // 통과·전멸 뒤에는 기다리지 않고 바로 다음으로 (자동 진행 전에 눌러도 같다)
      if (game.won) advance90()
      else if (performance.now() - endAt > 600) restartStage90()
    } else if (performance.now() - endAt > END_MS) (game.won ? nextLevel : retry)()
    return true
  }
  if (!started) {
    begin()
    return true
  }
  return false
}

// 90초 한 판을 새로 연다 (아직 시작 전 - 눌러야 시계가 간다)
function newRun90() {
  run90 = { banked: 0, easy: false, extended: false, finished: false }
  ninety = createNinety()
  finalScore = 0
  start(createGame(1, 'normal'))
  say(t('90초 게임. 화면을 누르면 시작'))
}

// 지금 점수: 도달 단계·길 진행·병사 수에 쌓인 보너스·벌점을 더한다 (부분 진행 포함)
const score90Now = () =>
  run90
    ? score90({
        level: game.level,
        progress: game.length > 0 ? game.d / game.length : 0,
        soldiers: Math.max(0, game.n),
        banked: run90.banked,
      })
    : 0

function begin() {
  started = true
  last = 0
  acc = 0
  if (is90() && run90 && !run90.finished) {
    // 여유모드면 +35% 시간으로 시작하고, 그 판은 글로벌 순위에서 뺀다 (scores.js 정책)
    run90.easy = shell.isEasy()
    run90.extended = run90.easy
    ninety = createNinety(run90.easy ? Math.round(90000 * 1.35) : 90000)
    startNinety(ninety, performance.now())
  }
  Sound.play('go')
  logEvent('start')
  say(
    is90()
      ? t('시작! {s}초 동안 단계를 이어 가며 점수를 모으세요', { s: Math.round(ninety.durationMs / 1000) })
      : t('출발! 손가락을 좌우로 끌어 문을 고르세요'),
  )
  dirty = true
}

const signOf = (op) => (op === '-' ? '−' : op)
// − 칸은 맞은 만큼 줄어든 숫자로 (0을 넘으면 + 로)
const netStr = (x) => (x > 0 ? `−${x}` : `+${-x}`)
const label = (cell, hit = 0) => {
  if (cell.op === '?') return '?'
  if (cell.op === '-' && cell.lo !== undefined) return `${netStr(cell.lo - hit)}~${netStr(cell.hi - hit)}`
  if (cell.lo !== undefined) return `${signOf(cell.op)}${cell.lo}~${cell.hi}`
  if (cell.op === '-') return netStr(cell.v - hit)
  return `${signOf(cell.op)}${cell.v}`
}
// − 칸이 + 로 뒤집혔나 (범위 칸은 가장 큰 수까지 넘어야)
const flippedCell = (cell, hit) => cell.op === '-' && hit > (cell.lo !== undefined ? cell.hi : cell.v)
const goodOp = (op) => op === '+' || op === '×'

// 놀이에서 생긴 일(events)을 소리·글자·효과로
function react(events, now) {
  for (const e of events) {
    if (e.kind === 'gate') {
      const up = e.after >= e.before
      Sound.play(up ? 'up' : 'down')
      bump = now
      fx.push({ kind: 'float', t0: now, dur: 900, x: game.x, y: SQUAD_Y - 52, text: `${signOf(e.op)}${e.v}`, color: up ? LOOK.good : LOOK.bad, big: true })
      fx.push({ kind: 'ring', t0: now, dur: 450, x: game.x, y: SQUAD_Y, color: up ? LOOK.good : LOOK.bad })
      if (up) burst(game.x, SQUAD_Y - 6, LOOK.good, now, 16, '✨')
      else {
        hurt(now, 4)
        burst(game.x, SQUAD_Y - 6, LOOK.bad, now, 10)
      }
      say(t('{op} 문 · 병사 {n}', { op: `${signOf(e.op)}${e.v}`, n: Math.max(0, e.after) }))
    } else if (e.kind === 'crowd') {
      // 중간 보스: 내가 더 많으면 하나도 안 잃고 쓰러뜨린다
      bump = now
      clashText(e.before, e.left, W / 2, SQUAD_Y - 100, now, 'crowd')
      if (e.won) {
        if (is90() && run90 && !run90.finished) run90.banked += SCORE90.midBoss
        Sound.play('smash')
        boom(W / 2, SQUAD_Y - 30, now, 1.4)
        shakeIt(now, 4, 200)
        burst(W / 2, SQUAD_Y - 30, LOOK.good, now, 16, '✨')
        fx.push({ kind: 'float', t0: now, dur: 900, x: game.x + 30, y: SQUAD_Y - 30, text: t('격파!'), color: LOOK.good, big: true })
        say(t('중간 보스를 쓰러뜨렸어요 · 병사 {n}', { n: game.n }))
      } else {
        clash = { mine: e.before, theirs: e.left, kind: 'crowd' }
        Sound.play('hit')
        if (Sound.on) navigator.vibrate?.(25)
        hurt(now, 10)
        boom(game.x, SQUAD_Y - 14, now, 1)
      }
    } else if (e.kind === 'guard') {
      const row = game.rows[e.row]
      const y = SQUAD_Y - 24
      const x = cellCenterX(row, e.cell)
      bump = now
      const mine = e.before ?? game.n + e.loss
      if (e.loss > 0) {
        clash = { mine, theirs: e.loss, kind: e.kind }
        clashText(mine, e.loss, x, SQUAD_Y - 100, now, e.kind)
        Sound.play('hit')
        if (Sound.on) navigator.vibrate?.(25)
        hurt(now, Math.min(10, 4 + e.loss / 4))
        boom(x, y, now, 1)
        fx.push({ kind: 'float', t0: now, dur: 800, x: game.x + 30, y: SQUAD_Y - 30, text: `−${e.loss}`, color: LOOK.bad, big: true })
      } else if (e.gain > 0) {
        Sound.play('flip')
        burst(game.x, SQUAD_Y - 8, LOOK.good, now, 14, '✨')
        fx.push({ kind: 'float', t0: now, dur: 900, x: game.x + 30, y: SQUAD_Y - 30, text: `+${e.gain}`, color: LOOK.good, big: true })
      }
    } else if (e.kind === 'break') {
      Sound.play('smash')
      const row = game.rows[e.row]
      boom(cellCenterX(row, e.cell), SQUAD_Y - 24, now, 0.8)
      shakeIt(now, 3, 160)
      if (e.gain > 0) {
        bump = now
        fx.push({ kind: 'float', t0: now, dur: 900, x: game.x + 30, y: SQUAD_Y - 30, text: `+${e.gain}`, color: LOOK.good, big: true })
      }
    } else if (e.kind === 'won') win(now)
    else if (e.kind === 'over') lose(now)
  }
}

// 부딪칠 때 셈: 💂22 > 🧟20 (내가 많으면 초록)
function clashText(mine, theirs, x, y, now, kind) {
  if (snap) return
  const foe = kind === 'guard' ? ICON.barrel : kind === 'boss' ? ICON.castle : ICON.giant
  const win = mine > theirs
  fx.push({ kind: 'float', t0: now, dur: 1300, x: Math.max(70, Math.min(W - 70, x)), y, text: `${ICON.soldier}${mine} ${win ? '>' : '≤'} ${foe}${theirs}`, color: win ? LOOK.good : LOOK.bad })
}

function shakeIt(now, amp, dur) {
  if (snap || calm()) return
  if (now - shake.t0 < shake.dur && shake.amp > amp) return
  shake = { t0: now, dur, amp }
}
// 병사가 다쳤을 때: 흔들림 + 가장자리 붉게
function hurt(now, amp) {
  shakeIt(now, amp, 240)
  flash = { t0: now, color: LOOK.bad }
}
// 쾅: 큰 불꽃 그림 + 조각
function boom(x, y, now, size) {
  if (snap) return
  fx.push({ kind: 'boom', t0: now, dur: 420, x, y, size })
  burst(x, y, LOOK.bullet, now, 12)
}
const cellCenterX = (row, k) => ROAD_L + ((k + 0.5) / row.cells.length) * (ROAD_R - ROAD_L)

function burst(x, y, color, now, many = 10, glyph = '') {
  if (calm() || snap) return
  if (sparks.length > 220) sparks.splice(0, sparks.length - 220)
  for (let k = 0; k < many; k++) {
    const a = Math.random() * Math.PI * 2
    const v = 60 + Math.random() * 110
    sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, t0: now, dur: 450 + Math.random() * 250, color, size: 3 + Math.random() * 3, glyph: glyph && k % 3 === 0 ? glyph : '' })
  }
}
// 총알이 맞은 자리에 작은 불티
function spark(x, y, now) {
  if (calm() || snap || sparks.length > 220) return
  for (let k = 0; k < 3; k++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4
    const v = 40 + Math.random() * 70
    sparks.push({ x: x + (Math.random() - 0.5) * 14, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t0: now, dur: 260, color: LOOK.bullet, size: 2.5 })
  }
}

function win(now) {
  const bl = game.boss.left ?? 0
  if (bl > 0) clashText(game.n + bl, bl, W / 2, screenY(game.boss.d) - 70, now, 'boss')
  endAt = now
  logEvent('clear')
  const by = screenY(game.boss.d)
  for (let k = 0; k < 4; k++) setTimeout(() => boom(W / 2 + (k - 1.5) * 44, by - 40 + (k % 2) * 26, performance.now(), 1.3), k * 90)
  shakeIt(now, 9, 450)
  burst(W / 2, by - 30, LOOK.castle, now, 20)
  if (is90()) {
    // 성 함락 보너스를 확정하고 잠깐 뒤 다음 단계로 자동 진행한다 (시계는 계속 간다).
    // 폭죽은 90초가 끝날 때만 터뜨린다
    if (run90 && !run90.finished) run90.banked += SCORE90.castle
    pendingNextAt = now + 700
    fx.push({ kind: 'banner', t0: now + 100, dur: 900, text: t('{n}단계 통과! +{bonus}점', { n: game.level, bonus: SCORE90.castle }) })
    setTimeout(() => Sound.play('clear'), 180)
    say(t('{n}단계 통과! 다음 단계로 갑니다', { n: game.level }))
    return
  }
  // 연습: 순위 제외. 최고 단계만 남긴다
  const best = store.read(BEST_KEY, 0)
  if (!(best >= game.level)) store.write(BEST_KEY, game.level)
  fx.push({ kind: 'banner', t0: now + 150, dur: 1300, text: t('통과!') })
  setTimeout(() => {
    Sound.play('clear')
    celebrate(confetti, { duration: 1600 })
  }, 180)
  save()
  say(t('{n}단계 통과! 병사 {left}명 남았어요. 화면을 누르면 다음 단계', { n: game.level, left: game.n }))
}

const WHY = {
  gate: '병사가 다 사라졌어요',
  guard: '통을 못 부쉈어요',
  crowd: '중간 보스를 못 넘었어요',
  boss: '대장 성을 못 무너뜨렸어요',
}
function lose(now) {
  endAt = now
  if (game.why === 'boss') clash = { mine: game.boss.mine ?? 0, theirs: game.boss.left ?? 0, kind: 'boss' }
  logEvent('over')
  Sound.play('over')
  hurt(now, 8)
  if (Sound.on) navigator.vibrate?.([60, 40, 60])
  if (is90()) {
    // 전멸 페널티를 확정하고 잠깐 뒤 같은 단계를 처음부터 다시 간다 (시계는 계속 간다)
    if (run90 && !run90.finished) run90.banked -= SCORE90.wipe
    pendingRestartAt = now + 900
    say(`${t(WHY[game.why] ?? WHY.gate)}. ${t('전멸 −{n}점, 같은 단계를 처음부터 다시 갑니다', { n: SCORE90.wipe })}`)
    return
  }
  say(`${t(WHY[game.why] ?? WHY.gate)}. ${t('화면을 누르면 이 단계를 처음부터')}`)
}

// 90초가 끝났다. 부분 진행까지 점수로 세고 90초 리그에 올린다 (여유모드는 글로벌 제외)
function finish90(now) {
  if (!run90 || run90.finished) return
  run90.finished = true
  pendingNextAt = 0
  pendingRestartAt = 0
  pauseNinety(ninety, now)
  finalScore = score90Now()
  endAt = now
  logEvent('finish')
  Sound.play('over')
  if (Sound.on) navigator.vibrate?.([60, 40, 60])
  if (finalScore > 0) celebrate(confetti, { duration: 900 })
  const best = store.read(BEST90_KEY, 0)
  if (finalScore > best) store.write(BEST90_KEY, finalScore)
  say(t('90초 끝! {score}점, {n}단계까지 갔어요. 화면을 누르면 한 번 더', { score: num(finalScore), n: game.level }))
  if (run90.easy && !shell.isEasy()) {
    // 여유모드로 늘어난 시간으로 낸 점수라 글로벌 순위에는 올리지 않고 내 기록에만 남긴다
    shell.saveLocalRank('90s', { score: finalScore, display: t('{n}점', { n: num(finalScore) }), label: t('여유모드') })
  } else hall.offer('90s', finalScore)
  showBar()
  dirty = true
}

// 이 단계부터 새로 나오는 것 - 바로 앞 단계와 견준다
function news(level) {
  if (level <= 1) return ''
  const now = levelSpec(level)
  const before = levelSpec(level - 1)
  const changes = []
  if (now.guard > 0 && !(before.guard > 0)) changes.push(t('문 앞에 통이 나와요'))
  if (now.three > 0 && !(before.three > 0)) changes.push(t('세 갈래 문이 나와요'))
  const lucky = (L) => generate(L).rows.some((r) => r.luck)
  if (lucky(level) && !lucky(level - 1)) changes.push(t('1분 30초가 지나면 운 구간이에요'))
  return changes.join(' · ')
}

function nextLevel() {
  start(createGame(game.level + 1, 'normal'))
  sayLevel()
}

// 90초: 통과하면 바로 다음 단계 (시계는 계속 간다, 출발을 다시 누르지 않는다)
function advance90() {
  if (!is90() || !run90 || run90.finished) return
  pendingNextAt = 0
  const keepFx = fx
  start(createGame(game.level + 1, 'normal'), { keepStarted: true })
  fx = keepFx
  const sub = news(game.level)
  if (sub) fx.push({ kind: 'banner', t0: performance.now() + 100, dur: 1600, text: t('{n}단계', { n: game.level }), sub })
  say(t('{n}단계', { n: game.level }))
}

// 90초: 전멸하면 같은 단계를 처음부터 (부분 진행 점수는 사라지고 페널티는 남는다)
function restartStage90() {
  if (!is90() || !run90 || run90.finished) return
  pendingRestartAt = 0
  start(restart(game), { keepStarted: true })
  say(t('{n}단계 처음부터 다시 갑니다', { n: game.level }))
}

function retry() {
  if (is90()) {
    newRun90()
    return
  }
  start(restart(game))
  say(t('{n}단계 처음부터. 화면을 누르면 출발', { n: game.level }))
}

const sayLevel = () => say(`${t('{n}단계', { n: game.level })}. ${t('화면을 누르면 출발')}`)

function start(next, { keepStarted = false } = {}) {
  game = next
  share.hide()
  started = keepStarted ? started : false
  target = W / 2
  drag = null
  fx = []
  sparks = []
  born = []
  shownMany = 0
  clash = null
  luckSaid = false
  endAt = 0
  againUntil = 0
  pendingNextAt = 0
  pendingRestartAt = 0
  againBtn.textContent = t('다시')
  if (!is90()) save()
  showBar()
  showMode()
  dirty = true
  const level = game.level + 1
  ;(window.requestIdleCallback ?? setTimeout)(() => prepare(level))
}

// 연습: 통과하면 다음 단계를 저장한다 (달리는 중인 판은 저장하지 않는다). 90초 모드는 저장하지 않는다 (늘 1단계부터)
function save() {
  if (is90()) return
  const level = game.won ? Math.min(MAX_LEVEL, game.level + 1) : game.level
  if (trial) {
    if (level <= savedLevel) return
    trial = false
  }
  store.write(SAVE_KEY, { level })
}

function setMode(next) {
  if (next === mode) return
  if (!is90()) save()
  mode = next
  store.write(MODE_KEY, mode)
  trial = false
  askBox.hidden = true
  hall.show('90s')
  if (is90()) {
    newRun90()
    return
  }
  start(createGame(savedLevelOf(), 'normal'))
  if (askResume()) return
  sayLevel()
}

function showMode() {
  for (const [m, btn] of Object.entries(modeBtns)) btn.setAttribute('aria-pressed', String(m === mode))
  ninetyBox.hidden = !is90()
}

document.addEventListener('visibilitychange', () => {
  if (!is90() || !started || run90?.finished) return
  if (document.hidden) pauseNinety(ninety, performance.now())
  else startNinety(ninety, performance.now())
})

/* ---------- 다시 왔을 때: 지난번 단계부터 이어서 할지 묻기 ---------- */

function askResume() {
  if (is90() || game.level <= 1) return false
  const best = store.read(BEST_KEY, 0)
  $('#ask-title').textContent = t('지난번 {n}단계까지 했어요', { n: game.level })
  $('#ask-best').textContent = best ? t('지금까지 최고 {n}단계 통과', { n: best }) : ''
  askContinue.textContent = t('{n}단계부터 이어서', { n: game.level })
  askBox.hidden = false
  askContinue.focus({ preventScroll: true })
  say(t('지난번 {n}단계까지 했어요. 이어서 할지, 1단계부터 다시 할지 고르세요', { n: game.level }))
  return true
}
function closeAsk() {
  askBox.hidden = true
  canvas.focus({ preventScroll: true })
}
askContinue.addEventListener('click', () => {
  closeAsk()
  sayLevel()
  dirty = true
})
askRestart.addEventListener('click', () => {
  closeAsk()
  trial = false
  start(createGame(1, 'normal'))
  say(t('1단계부터 다시 합니다'))
})

/* ---------- 손가락·자판 ---------- */

canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return
  e.preventDefault()
  canvas.focus({ preventScroll: true })
  if (asking()) return
  if (!started && !game.won && !game.over) begin() // 출발하는 손가락으로 바로 끌 수 있게
  else if (proceed()) return
  try {
    canvas.setPointerCapture(e.pointerId) // 손가락이 판 밖으로 나가도 계속 받는다
  } catch {}
  drag = { id: e.pointerId, px: toLogicalX(e.clientX), x: game.x }
})
canvas.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return
  target = drag.x + (toLogicalX(e.clientX) - drag.px) * DRAG
  // 끝까지 밀었으면 거기서부터 다시 잰다 (반대로 돌아올 때 바로 움직이게)
  const clamped = Math.max(ROAD_L, Math.min(ROAD_R, target))
  if (clamped !== target) {
    drag.x = clamped
    drag.px = toLogicalX(e.clientX)
    target = clamped
  }
})
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  canvas.addEventListener(type, (e) => {
    if (drag && e.pointerId === drag.id) drag = null
  })
}

againBtn.addEventListener('click', () => {
  if (asking()) return
  if (is90() && run90?.finished) return newRun90()
  const now = performance.now()
  if (started && !game.won && !game.over && now > againUntil) {
    againUntil = now + AGAIN_MS
    againBtn.textContent = t('한 번 더')
    setTimeout(() => {
      if (performance.now() >= againUntil) againBtn.textContent = t('다시')
    }, AGAIN_MS)
    return
  }
  retry()
})
modeBtns['90s'].addEventListener('click', () => setMode('90s'))
modeBtns.practice.addEventListener('click', () => setMode('practice'))
bindSoundButton(soundBtn, Sound)

const KEY_DIR = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || asking()) return
  const onControl = e.target instanceof Element && e.target.closest('button, a, input')
  if (e.code === 'KeyM' && !e.repeat) return soundBtn.click()
  if (KEY_DIR[e.code] && !(e.target instanceof Element && e.target.closest('input, select, textarea'))) {
    e.preventDefault()
    keys.add(e.code)
    if (!started && !game.won && !game.over) begin()
    return
  }
  if ((e.code === 'Enter' || e.code === 'Space') && !onControl) {
    e.preventDefault()
    proceed()
  }
})
window.addEventListener('keyup', (e) => keys.delete(e.code))
window.addEventListener('blur', () => keys.clear())

let shownBar = ''
function showBar() {
  const pct = Math.min(100, Math.max(0, Math.floor((game.d / game.length) * 100)))
  const level = `${t('{n}단계', { n: game.level })} · ${pct}%`
  const count = t('병사 {n}', { n: Math.max(0, game.n) })
  if (level + count === shownBar) return
  shownBar = level + count
  levelBox.textContent = level
  countBox.textContent = count
}

const say = (text) => {
  statusBox.textContent = text
}

/* ---------- 그리기 ---------- */

let dpr = 0
function resize() {
  const next = Math.min(window.devicePixelRatio || 1, 2)
  if (next === dpr) return
  dpr = next
  canvas.width = Math.round(W * dpr)
  canvas.height = Math.round(H * dpr)
  dirty = true
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath()
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r)
  else ctx.rect(x, y, w, h)
}
const ease = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : p * p * (3 - 2 * p))
const clamp01 = (p) => Math.max(0, Math.min(1, p))

function text(str, x, y, size, color, weight = 800, align = 'center') {
  ctx.font = `${weight} ${size}px ${FONT}`
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  ctx.fillText(str, x, y)
}
// 글자 폭이 w 를 넘으면 줄여서 쓴다
function fitText(str, x, y, size, w, color, weight = 800) {
  ctx.font = `${weight} ${size}px ${FONT}`
  const m = ctx.measureText(str).width
  text(str, x, y, m > w ? Math.max(10, Math.floor((size * w) / m)) : size, color, weight)
}

// 길가 풍경 한 조각: 구간 번호로 정해지는 나무·덤불 (같은 길이면 같은 풍경)
function roadside(k, side) {
  const r = Math.abs(wobble(k * 3 + (side > 0 ? 7 : 1)))
  const y = screenY(k * 92) + r * 34
  if (y < -70 || y > H + 70) return
  const x = side < 0 ? 6 + r * 16 : W - 6 - r * 16
  if (r < 0.62) {
    // 둥근 나무
    ctx.fillStyle = '#5a4230'
    ctx.fillRect(x - 2.5, y + 8, 5, 20)
    ctx.fillStyle = LOOK.tree
    ctx.beginPath()
    ctx.arc(x, y, 21, 0, Math.PI * 2)
    ctx.arc(x - 13 * side, y + 9, 14, 0, Math.PI * 2)
    ctx.arc(x + 12 * side, y + 10, 13, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = LOOK.treeTop
    ctx.beginPath()
    ctx.arc(x - 6, y - 8, 10, 0, Math.PI * 2)
    ctx.fill()
  } else {
    // 덤불 (가끔 테라코타 잎)
    ctx.fillStyle = r > 0.88 ? LOOK.flag : LOOK.bush
    ctx.beginPath()
    ctx.arc(x, y + 12, 15, 0, Math.PI * 2)
    ctx.arc(x - 12 * side, y + 17, 10, 0, Math.PI * 2)
    ctx.arc(x + 11 * side, y + 18, 9, 0, Math.PI * 2)
    ctx.fill()
  }
}

function drawRoad() {
  // 짙은 초록 밤하늘에서 언덕으로
  const sky = ctx.createLinearGradient(0, 0, 0, H)
  sky.addColorStop(0, LOOK.sky)
  sky.addColorStop(0.45, LOOK.ground)
  sky.addColorStop(1, LOOK.ground)
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, W, H)
  // 별
  ctx.fillStyle = LOOK.cream
  for (let k = 0; k < 26; k++) {
    const sx = (Math.abs(wobble(k * 7 + 2)) * W + W) % W
    const sy = Math.abs(wobble(k * 11 + 5)) * 210
    ctx.globalAlpha = 0.25 + Math.abs(wobble(k)) * 0.5
    ctx.beginPath()
    ctx.arc(sx, sy, 1.3, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
  // 먼 언덕
  ctx.fillStyle = LOOK.hillFar
  ctx.beginPath()
  ctx.ellipse(-30, 168, 150, 62, 0, 0, Math.PI * 2)
  ctx.ellipse(W + 40, 190, 160, 70, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = LOOK.hill
  ctx.beginPath()
  ctx.ellipse(-70, 300, 150, 90, 0, 0, Math.PI * 2)
  ctx.ellipse(W + 80, 340, 160, 100, 0, 0, Math.PI * 2)
  ctx.fill()
  // 테라코타 길
  ctx.fillStyle = LOOK.road
  ctx.fillRect(ROAD_L, 0, ROAD_R - ROAD_L, H)
  const shade = ctx.createLinearGradient(ROAD_L, 0, ROAD_R, 0)
  shade.addColorStop(0, 'rgba(0,0,0,0.16)')
  shade.addColorStop(0.18, 'rgba(0,0,0,0)')
  shade.addColorStop(0.82, 'rgba(0,0,0,0)')
  shade.addColorStop(1, 'rgba(0,0,0,0.16)')
  ctx.fillStyle = shade
  ctx.fillRect(ROAD_L, 0, ROAD_R - ROAD_L, H)
  ctx.fillStyle = LOOK.edge
  ctx.fillRect(ROAD_L - 3, 0, 3, H)
  ctx.fillRect(ROAD_R, 0, 3, H)
  // 길 위 돌멩이 (걷는 느낌)
  ctx.fillStyle = LOOK.dash
  const k0 = Math.floor((game.d - (H - SQUAD_Y)) / 46)
  for (let k = k0; k < k0 + 16; k++) {
    const y = screenY(k * 46)
    const x = ROAD_L + 24 + Math.abs(wobble(k * 5 + 3)) * (ROAD_R - ROAD_L - 48)
    ctx.globalAlpha = 0.5
    ctx.beginPath()
    ctx.ellipse(x, y, 7 + Math.abs(wobble(k)) * 6, 3.4, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
  // 크림 달과 종이 비행기 (먼 풍경이라 가만히 있다)
  const glow = ctx.createRadialGradient(304, 122, 10, 304, 122, 78)
  glow.addColorStop(0, 'rgba(247, 234, 208, 0.5)')
  glow.addColorStop(1, 'rgba(247, 234, 208, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(216, 34, 144, 176)
  ctx.fillStyle = LOOK.moon
  ctx.beginPath()
  ctx.arc(304, 122, 35, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(250, 243, 227, 0.55)'
  ctx.lineWidth = 1.4
  ctx.setLineDash([4, 5])
  ctx.beginPath()
  ctx.moveTo(46, 84)
  ctx.quadraticCurveTo(160, 44, 238, 104)
  ctx.stroke()
  ctx.setLineDash([])
  // 접힌 종이 비행기
  ctx.fillStyle = LOOK.cream
  ctx.beginPath()
  ctx.moveTo(224, 122)
  ctx.lineTo(302, 92)
  ctx.lineTo(266, 142)
  ctx.lineTo(252, 122)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = LOOK.castleDark
  ctx.beginPath()
  ctx.moveTo(252, 122)
  ctx.lineTo(302, 92)
  ctx.lineTo(266, 142)
  ctx.closePath()
  ctx.fill()
  // 길가 나무·덤불
  const s0 = Math.floor((game.d - (H - SQUAD_Y)) / 92)
  for (let k = s0; k < s0 + 9; k++) {
    roadside(k, -1)
    roadside(k + 40, 1)
  }
  // 운 구간 시작 표시
  const lf = luckFrom()
  if (lf < game.length) {
    const y = screenY(lf)
    if (y > -20 && y < H) {
      ctx.fillStyle = LOOK.luckBg
      ctx.fillRect(ROAD_L, y - 12, ROAD_R - ROAD_L, 24)
      text(t('여기부터 운 구간'), W / 2, y, 13, LOOK.luckInk)
    }
  }
}

function drawGate(row) {
  const y = screenY(row.d) - 20 // 문 아래 끝이 부대 한가운데에 닿을 때 지난다
  if (y < -90 || y > H + 40) return
  const n = row.cells.length
  const cw = (ROAD_R - ROAD_L) / n
  const fog = hidden(row.d)
  row.cells.forEach((cell, k) => {
    const x = ROAD_L + k * cw
    const took = row.done && row.took === k
    const hit = row.done ? 0 : gateHit(game, cell)
    const luckCell = cell.op === '?' || cell.lo !== undefined
    const good = cell.op !== '?' && (goodOp(cell.op) || flippedCell(cell, hit))
    const bg = fog ? LOOK.fogBg : luckCell ? LOOK.luckBg : good ? LOOK.goodBg : LOOK.badBg
    const fg = fog ? LOOK.fogInk : luckCell ? LOOK.luckInk : good ? LOOK.goodInk : LOOK.badInk
    ctx.globalAlpha = row.done && !took ? 0.35 : 1
    // 맞는 중인 − 칸은 살짝 떨린다
    const jig = hit && !row.done && cell.uiHitAt && performance.now() - cell.uiHitAt < 90 ? 1.5 : 0
    const gx = x + 4 + jig
    const gw = cw - 8
    const top = y - 62 // 아치 꼭대기
    const foot = y + 22 // 기둥 발
    const r = Math.min(gw / 2, 46) // 지붕 둥글기
    // 기둥
    ctx.fillStyle = bg
    ctx.fillRect(gx, y - 16, 9, foot - (y - 16))
    ctx.fillRect(gx + gw - 9, y - 16, 9, foot - (y - 16))
    // 아치 판: 둥근 지붕 + 연산 표시
    ctx.beginPath()
    ctx.moveTo(gx, y - 8)
    ctx.lineTo(gx, top + r)
    ctx.arc(gx + r, top + r, r, Math.PI, Math.PI * 1.5)
    ctx.lineTo(gx + gw - r, top)
    ctx.arc(gx + gw - r, top + r, r, Math.PI * 1.5, 0)
    ctx.lineTo(gx + gw, y - 8)
    ctx.closePath()
    ctx.fillStyle = bg
    ctx.fill()
    ctx.lineWidth = took ? 3.5 : 2
    ctx.strokeStyle = fg
    ctx.stroke()
    // 지붕 안쪽 테라코타 띠
    ctx.beginPath()
    ctx.moveTo(gx + 8, top + r)
    ctx.arc(gx + r, top + r, r - 8, Math.PI, Math.PI * 1.5)
    ctx.lineTo(gx + gw - r, top + 8)
    ctx.arc(gx + gw - r, top + r, r - 8, Math.PI * 1.5, 0)
    ctx.lineWidth = 4
    ctx.strokeStyle = LOOK.flag
    ctx.globalAlpha *= 0.75
    ctx.stroke()
    ctx.globalAlpha = row.done && !took ? 0.35 : 1
    const str = fog ? '···' : row.done && took && row.got ? `${signOf(row.got.op)}${row.got.v}` : label(cell, hit)
    fitText(str, x + cw / 2 + jig, y - 26, n === 3 ? 24 : 30, cw - 22, fg)
    ctx.globalAlpha = 1
    // 통: 문 바로 앞, 그 칸 길 위
    if (cell.guard && !cell.passed) {
      const left = cell.guard - killed(game, row, cell)
      const by = screenY(row.d - GUARD_AHEAD) - 4
      if (by < H + 30) drawBarrel(x + cw / 2, by, fog ? null : left, cell.uiHitAt, current(game) === row)
    }
  })
}

// 남은 수 left (음수면 + 로 뒤집힌 것), null 이면 안 보이는 수
function drawBarrel(x, y, left, hitAt, next = false) {
  const jig = hitAt && performance.now() - hitAt < 90 ? 1.5 : 0
  // 나무 통: 배불뚝한 몸통 + 쇠테
  ctx.fillStyle = 'rgba(0,0,0,0.25)'
  ctx.beginPath()
  ctx.ellipse(x + jig, y + 15, 20, 5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(x - 17 + jig, y - 17)
  ctx.quadraticCurveTo(x - 23 + jig, y, x - 17 + jig, y + 15)
  ctx.lineTo(x + 17 + jig, y + 15)
  ctx.quadraticCurveTo(x + 23 + jig, y, x + 17 + jig, y - 17)
  ctx.closePath()
  ctx.fillStyle = LOOK.barrel
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(x + jig, y - 17, 17, 5, 0, 0, Math.PI * 2)
  ctx.fillStyle = LOOK.barrelTop
  ctx.fill()
  ctx.strokeStyle = 'rgba(60, 40, 20, 0.55)'
  ctx.lineWidth = 3
  for (const dy of [-8, 6]) {
    ctx.beginPath()
    ctx.moveTo(x - 20 + jig, y + dy)
    ctx.quadraticCurveTo(x + jig, y + dy + 4, x + 20 + jig, y + dy)
    ctx.stroke()
  }
  const str = left === null ? '?' : left > 0 ? String(left) : `+${-left}`
  pill(str, x, y + 16, 14, left !== null && left <= 0 ? LOOK.good : LOOK.barrel, '#fff8ea')
  if (next && left !== null && left >= game.n) odds(left, x, y + 36)
}

// 둥근 글자 상자
function pill(str, x, y, size, bg, fg) {
  ctx.font = `800 ${size}px ${FONT}`
  const w = Math.max(size * 2, ctx.measureText(str).width + size)
  roundRect(x - w / 2, y - size * 0.8, w, size * 1.6, size * 0.8)
  ctx.fillStyle = bg
  ctx.fill()
  text(str, x, y + 1, size, fg)
}

// 지금 병사 수로 이길지: 바로 다음에 만날 상대 수 옆에만 작은 표 (내가 더 많으면 초록 '이겨요').
// 사이에 문이 남아 있으면 그 문에서 병사 수가 바뀌므로 먼 상대에는 띄우지 않는다
function odds(left, x, y, fromLeft = false) {
  if (left <= 0 || !started || game.won || game.over || snap) return
  const win = game.n > left
  const str = win ? t('이겨요') : t('밀려요')
  ctx.font = `800 11px ${FONT}`
  const w = Math.max(22, ctx.measureText(str).width + 11)
  let cx = fromLeft ? x + w / 2 : x
  cx = Math.min(W - w / 2 - 4, Math.max(w / 2 + 4, cx))
  pill(str, cx, y, 11, win ? LOOK.good : LOOK.bad, '#ffffff')
}

/* ---------- 이모지 그림 ---------- */

// 병사·적·대장은 이모지로 그린다. 기기마다 모양은 조금 다르다. 이모지를 못 그리는 기기면 도형으로
const EMOJI_FONT = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Samsung Color Emoji", "Twemoji Mozilla", sans-serif'
const ICON = { soldier: '💂', enemy: '🧟', giant: '👾', barrel: '🛢️', boss: '👹', castle: '🏰', boom: '💥' }
const sprites = new Map()
function sprite(ch, size) {
  const key = `${ch}|${size}|${dpr}`
  let cv = sprites.get(key)
  if (cv) return cv
  const px = Math.ceil(size * 1.25 * Math.max(1, dpr))
  cv = document.createElement('canvas')
  cv.width = px
  cv.height = px
  const c = cv.getContext('2d')
  c.font = `${Math.round(px / 1.25)}px ${EMOJI_FONT}`
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(ch, px / 2, px / 2 + px * 0.04)
  sprites.set(key, cv)
  return cv
}
function emoji(ch, x, y, size, scale = 1) {
  const s = size * 1.25 * scale
  ctx.drawImage(sprite(ch, size), x - s / 2, y - s / 2, s, s)
}
// 이모지가 색으로 그려지나 (안 되면 네모·빈칸이 나온다)
const EMOJI = (() => {
  try {
    const cv = document.createElement('canvas')
    cv.width = cv.height = 24
    const c = cv.getContext('2d')
    c.font = `20px ${EMOJI_FONT}`
    c.textBaseline = 'middle'
    c.fillText(ICON.enemy, 0, 12)
    const d = c.getImageData(0, 0, 24, 24).data
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 100 && (Math.abs(d[i] - d[i + 1]) > 30 || Math.abs(d[i + 1] - d[i + 2]) > 30)) return true
  } catch {}
  return false
})()

// 둥근 철모 병사 (뒤에서 본 모습, 머리:몸 1:1). 한 번 그려 두고 복사해 쓴다 (많아도 빠르다)
const soldierSprites = new Map()
function soldierSprite() {
  const key = `${LOOK === DARK ? 'd' : 'l'}|${dpr}`
  let cv = soldierSprites.get(key)
  if (cv) return cv
  const SS = 3 * Math.max(1, dpr) // 또렷하게 크게 그려 줄여 쓴다
  cv = document.createElement('canvas')
  cv.width = 40 * SS
  cv.height = 50 * SS
  const c = cv.getContext('2d')
  c.setTransform(SS, 0, 0, SS, 20 * SS, 25 * SS)
  const rr = (x, y, w, h, r) => {
    c.beginPath()
    if (c.roundRect) c.roundRect(x, y, w, h, r)
    else c.rect(x, y, w, h)
  }
  // 그림자
  c.fillStyle = 'rgba(0,0,0,0.28)'
  c.beginPath()
  c.ellipse(0, 21, 14, 4, 0, 0, Math.PI * 2)
  c.fill()
  const outline = 'rgba(18, 38, 26, 0.85)'
  // 다리·군화
  c.fillStyle = LOOK.soldierDark
  rr(-11, 14, 9, 8, 3)
  c.fill()
  rr(2, 14, 9, 8, 3)
  c.fill()
  // 팔
  c.fillStyle = LOOK.soldier
  c.strokeStyle = outline
  c.lineWidth = 1.8
  c.beginPath()
  c.arc(-15, 9, 5.5, 0, Math.PI * 2)
  c.fill()
  c.stroke()
  c.beginPath()
  c.arc(15, 9, 5.5, 0, Math.PI * 2)
  c.fill()
  c.stroke()
  // 몸통 (녹색 군복)
  rr(-14, -2, 28, 21, 10)
  c.fill()
  c.stroke()
  // 배낭 (몸통보다 밝게, 윤곽으로 또렷하게)
  c.fillStyle = LOOK.treeTop
  rr(-9, 1, 18, 15, 5)
  c.fill()
  c.strokeStyle = outline
  c.lineWidth = 1.8
  c.stroke()
  c.beginPath()
  c.moveTo(-9, 6.5)
  c.lineTo(9, 6.5)
  c.stroke()
  rr(-3.5, 8.5, 7, 5, 2)
  c.stroke()
  // 목덜미
  c.fillStyle = LOOK.soldierHead
  rr(-5, -6, 10, 6, 3)
  c.fill()
  // 철모: 둥근 돔 + 챙
  c.fillStyle = LOOK.soldierDark
  c.strokeStyle = outline
  c.lineWidth = 2
  c.beginPath()
  c.arc(0, -5, 13, Math.PI, 0)
  c.closePath()
  c.fill()
  c.stroke()
  c.beginPath()
  c.ellipse(0, -5, 15, 4, 0, 0, Math.PI * 2)
  c.fill()
  c.stroke()
  // 철모 빛
  c.strokeStyle = 'rgba(250, 243, 227, 0.45)'
  c.lineWidth = 2.6
  c.lineCap = 'round'
  c.beginPath()
  c.arc(0, -5, 9, Math.PI * 1.18, Math.PI * 1.52)
  c.stroke()
  soldierSprites.set(key, cv)
  return cv
}
function drawSoldier(x, y, sc = 1) {
  const w = 40 * sc
  const h = 50 * sc
  ctx.drawImage(soldierSprite(), x - w / 2, y - h / 2, w, h)
}
const wobble = (k) => Math.sin(k * 12.9898) * 43758.5453 % 1 // k 마다 정해진 흔들림 (-1~1)

// 중간 보스: 둥글고 큰 괴물 (뿔·눈·배)
function drawGiant(x, y, sc = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(sc, sc)
  ctx.fillStyle = 'rgba(0,0,0,0.28)'
  ctx.beginPath()
  ctx.ellipse(0, 34, 30, 7, 0, 0, Math.PI * 2)
  ctx.fill()
  // 뿔
  ctx.fillStyle = LOOK.castleDark
  for (const s of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(s * 18, -24)
    ctx.quadraticCurveTo(s * 34, -38, s * 30, -18)
    ctx.quadraticCurveTo(s * 24, -14, s * 16, -14)
    ctx.closePath()
    ctx.fill()
  }
  // 몸통
  ctx.fillStyle = LOOK.enemy
  ctx.beginPath()
  ctx.arc(0, 0, 33, 0, Math.PI * 2)
  ctx.fill()
  // 팔
  ctx.beginPath()
  ctx.arc(-33, 12, 10, 0, Math.PI * 2)
  ctx.arc(33, 12, 10, 0, Math.PI * 2)
  ctx.fill()
  // 배
  ctx.fillStyle = 'rgba(250, 243, 227, 0.35)'
  ctx.beginPath()
  ctx.ellipse(0, 14, 17, 14, 0, 0, Math.PI * 2)
  ctx.fill()
  // 눈·입
  ctx.fillStyle = LOOK.cream
  ctx.beginPath()
  ctx.arc(-11, -10, 7, 0, Math.PI * 2)
  ctx.arc(11, -10, 7, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#2a1c14'
  ctx.beginPath()
  ctx.arc(-11, -9, 3.4, 0, Math.PI * 2)
  ctx.arc(11, -9, 3.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#2a1c14'
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-17, -20)
  ctx.lineTo(-5, -15)
  ctx.moveTo(17, -20)
  ctx.lineTo(5, -15)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(0, 6, 9, Math.PI * 1.15, Math.PI * 1.85)
  ctx.stroke()
  ctx.restore()
}

// 대장 성: 불 켜진 크림 성 (탑·아치 문·깃발). y 는 성 발밑
function drawCastle(x, y, jig) {
  ctx.save()
  ctx.translate(x + jig, y)
  ctx.fillStyle = 'rgba(0,0,0,0.28)'
  ctx.beginPath()
  ctx.ellipse(0, 2, 88, 10, 0, 0, Math.PI * 2)
  ctx.fill()
  const tower = (tx, tw, th) => {
    ctx.fillStyle = LOOK.castle
    ctx.fillRect(tx - tw / 2, -th, tw, th)
    for (let k = 0; k < 3; k++) ctx.fillRect(tx - tw / 2 + k * (tw / 3), -th - 9, tw / 3 - 3, 10)
    ctx.fillStyle = LOOK.castleDark
    ctx.beginPath()
    ctx.moveTo(tx - tw / 2 - 3, -th - 8)
    ctx.lineTo(tx, -th - 34)
    ctx.lineTo(tx + tw / 2 + 3, -th - 8)
    ctx.closePath()
    ctx.fill()
  }
  tower(-62, 34, 74)
  tower(62, 34, 74)
  // 본채
  ctx.fillStyle = LOOK.castle
  ctx.fillRect(-52, -86, 104, 86)
  for (let k = 0; k < 5; k++) ctx.fillRect(-52 + k * 22, -96, 14, 11)
  tower(0, 40, 118)
  // 깃발
  ctx.strokeStyle = LOOK.castleDark
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(0, -150)
  ctx.lineTo(0, -172)
  ctx.stroke()
  ctx.fillStyle = LOOK.gold
  ctx.beginPath()
  ctx.moveTo(0, -172)
  ctx.lineTo(26, -165)
  ctx.lineTo(0, -158)
  ctx.closePath()
  ctx.fill()
  // 불 켜진 창
  ctx.fillStyle = '#f5b95e'
  const win = (wx, wy, ww = 9, wh = 14) => {
    ctx.beginPath()
    ctx.moveTo(wx - ww / 2, wy)
    ctx.lineTo(wx - ww / 2, wy - wh + ww / 2)
    ctx.arc(wx, wy - wh + ww / 2, ww / 2, Math.PI, 0)
    ctx.lineTo(wx + ww / 2, wy)
    ctx.closePath()
    ctx.fill()
  }
  win(0, -96, 12, 20)
  win(-62, -48)
  win(62, -48)
  win(-32, -58)
  win(32, -58)
  win(-32, -28)
  win(32, -28)
  // 아치 대문 (빛이 새어 나온다)
  const glow = ctx.createRadialGradient(0, -8, 4, 0, -8, 46)
  glow.addColorStop(0, 'rgba(245, 185, 94, 0.55)')
  glow.addColorStop(1, 'rgba(245, 185, 94, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(-48, -56, 96, 56)
  ctx.fillStyle = '#e89a4a'
  ctx.beginPath()
  ctx.moveTo(-16, 0)
  ctx.lineTo(-16, -26)
  ctx.arc(0, -26, 16, Math.PI, 0)
  ctx.lineTo(16, 0)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

// 중간 보스: 길을 막는 큰 괴물 하나. 위에 남은 숫자
const GIANT = 66
function drawCrowd(row, now) {
  const y = screenY(row.d)
  if (y < -100 || y > H + 60) return
  if (row.done) return // 쓰러뜨렸거나 부딪쳐 끝났다
  const known = row.e !== undefined
  const left = known ? Math.max(0, row.e - killed(game, row)) : 0
  const fog = hidden(row.d)
  const hitFresh = row.uiHitAt && now - row.uiHitAt < 90
  const bob = Math.sin(now / 260) * 2
  const jig = hitFresh ? (Math.random() - 0.5) * 3 : 0
  const cy = y - GIANT / 2 + bob
  drawGiant(W / 2 + jig, cy, hitFresh ? 1.06 : 1)
  const top = y - GIANT - 22
  const luckLabel = !known && row.lo !== undefined
  const str = fog ? '?' : luckLabel ? `${row.lo}~${row.hi}` : String(left)
  const bg = luckLabel ? LOOK.luckBg : LOOK.bad
  const fg = luckLabel ? LOOK.luck : '#ffffff'
  const big = hitFresh ? 17 : 15
  pill(str, W / 2, top, big, bg, fg)
  if (known && !fog && current(game) === row) {
    ctx.font = `800 ${big}px ${FONT}`
    const pw = Math.max(big * 2, ctx.measureText(str).width + big)
    odds(left, W / 2 + pw / 2 + 6, top, true)
  }
}

function drawBoss(now) {
  const b = game.boss
  const y = screenY(b.d)
  if (y < -190 || y > H + 60) return
  const hitFresh = b.uiHitAt && now - b.uiHitAt < 90
  const jig = hitFresh ? (Math.random() - 0.5) * 3 : 0
  if (!b.done) {
    drawCastle(W / 2, y, jig)
    // 성 양옆 졸개: 작은 둥근 괴물
    for (let k = 0; k < 6; k++) drawGiant(W / 2 + (k < 3 ? -1 : 1) * (96 + (k % 3) * 20), y - 16 - (k % 3) * 8, 0.42)
  } else if (EMOJI) {
    emoji(ICON.boom, W / 2, y - 50, 70)
  } else {
    ctx.fillStyle = LOOK.bullet
    ctx.beginPath()
    ctx.arc(W / 2, y - 50, 34, 0, Math.PI * 2)
    ctx.fill()
  }
  if (b.done) return
  if (current(game) === b && (b.lo === undefined || b.real !== undefined)) odds(bossHp(b) - killed(game, b), W / 2, y + 18)
  pill(bossText(), W / 2, y - 6, hitFresh ? 17 : 15, b.lo !== undefined && b.real === undefined ? LOOK.luck : LOOK.bad, '#ffffff')
}

// 대장 성 남은 체력 (운 구간이면 맞기 전까지 폭으로)
function bossText() {
  const b = game.boss
  if (b.lo !== undefined && b.real === undefined) return `${b.lo}~${b.hi}`
  return String(Math.max(0, bossHp(b) - killed(game, b)))
}

// 부대 그림 자리: 가운데부터 육각 고리로 (병사가 커서 최대 37명까지 그리고, 그보다 많으면 숫자로)
const SQUAD_MAX = 37
const SPOTS = (() => {
  const out = []
  for (let k = 0; k < SQUAD_MAX; k++) {
    const ring = k === 0 ? 0 : Math.floor((Math.sqrt(12 * k - 3) + 3) / 6)
    const first = ring === 0 ? 0 : 3 * ring * (ring - 1) + 1
    const a = ring === 0 ? 0 : ((k - first) / (6 * ring)) * Math.PI * 2 + ring * 0.4
    out.push([Math.cos(a) * ring * 22 + wobble(k) * 1.5, Math.sin(a) * ring * 20 + wobble(k + 3) * 1.2])
  }
  return out
})()

function drawSquad(now) {
  if (game.n <= 0) return
  const many = Math.min(game.n, SQUAD_MAX)
  // 늘면 하나씩 튀어나오고, 줄면 쓰러진 자리에 조각이 튄다
  if (!snap) {
    if (many > shownMany) for (let k = shownMany; k < many; k++) born[k] = now + (k - shownMany) * 14
    else if (many < shownMany) {
      for (let k = many; k < shownMany && k < many + 14; k++) burst(game.x + SPOTS[k][0], SQUAD_Y + SPOTS[k][1], LOOK.bad, now, 2)
    }
    shownMany = many
  }
  const walking = started && !game.won && !game.over
  const order = []
  for (let k = 0; k < many; k++) order.push(k)
  order.sort((a, b) => SPOTS[a][1] - SPOTS[b][1]) // 위(먼 쪽)부터
  // 길 가장자리에서는 화면 밖으로 나가지 않게 옆으로만 좁힌다
  const roomL = Math.min(1, (game.x - 10) / 70)
  const roomR = Math.min(1, (W - 10 - game.x) / 70)
  for (const k of order) {
    const dy = SPOTS[k][1]
    const dx = SPOTS[k][0] * (SPOTS[k][0] < 0 ? roomL : roomR)
    const p = snap ? 1 : (now - (born[k] ?? 0)) / 260
    if (p < 0) continue
    const sc = p >= 1 ? 1 : 1 + 0.5 * Math.sin(p * Math.PI) - 0.5 * (1 - p) // 툭 튀어나온다
    const bob = walking ? Math.abs(Math.sin(now / 110 + k * 1.3)) * -2.5 : 0
    drawSoldier(game.x + dx, SQUAD_Y + dy + bob, Math.max(0.1, sc))
  }
  drawBullets(now, many)
  // 병사 수
  const top = SQUAD_Y - Math.sqrt(many) * 10 - 46
  const str = String(game.n)
  const q = (now - bump) / 300
  const size = q >= 0 && q < 1 ? 17 + 7 * Math.sin(q * Math.PI) : 17
  ctx.font = `800 ${size}px ${FONT}`
  const w = Math.max(40, ctx.measureText(str).width + 22)
  roundRect(game.x - w / 2, top - size * 0.78, w, size * 1.56, size * 0.78)
  ctx.fillStyle = LOOK.cream
  ctx.fill()
  text(str, game.x, top, size, LOOK.goodInk)
}

// 총알: 앞줄 병사들이 지금 쏘는 곳으로 줄줄이
function drawBullets(now, many) {
  const aim = aimTarget()
  if (!aim || game.won || game.over || !started || snap) return
  const shooters = Math.min(many, 4 + Math.floor(Math.sqrt(game.n) * 1.4), 14)
  ctx.fillStyle = LOOK.bullet
  for (let k = 0; k < shooters; k++) {
    const [dx, dy] = SPOTS[k]
    const sx = game.x + dx
    const sy = SQUAD_Y + dy - 12
    const tx = aim.spread ? aim.x + wobble(k * 5) * aim.spread : aim.x + dx * 0.3
    const len = sy - aim.y
    if (len <= 0) continue
    const speed = 900 // 화면 거리/초
    for (let j = 0; j < 3; j++) {
      const p = ((now * speed) / 1000 / len + k * 0.137 + j / 3) % 1
      const x = sx + (tx - sx) * p
      const y = sy - len * p
      ctx.globalAlpha = 0.35
      ctx.fillRect(x - 1, y + 4, 2, 7)
      ctx.globalAlpha = 1
      ctx.beginPath()
      ctx.arc(x, y, 2.2, 0, Math.PI * 2)
      ctx.fill()
    }
    // 총구 불빛
    if ((now / 60 + k) % 3 < 1) {
      ctx.globalAlpha = 0.8
      ctx.beginPath()
      ctx.arc(sx, sy, 3, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1
    }
  }
}

// 지금 쏘고 있는 곳 { x, y, spread } (안 쏘면 null)
function aimTarget() {
  const o = current(game)
  if (o.kind === 'gate') {
    const k = cellAt(o, game.x)
    const cell = o.cells[k]
    const cx = cellCenterX(o, k)
    if (cell.guard && !cell.passed) {
      if (game.d < o.d - GUARD_AHEAD - RANGE) return null
      return { x: cx, y: screenY(o.d - GUARD_AHEAD) - 8 }
    }
    if (cell.op !== '-' || game.d < (cell.guard ? o.d - GUARD_AHEAD : o.d - RANGE)) return null
    return { x: cx, y: screenY(o.d) - 20 }
  }
  const range = o.kind === 'boss' ? BOSS_RANGE : RANGE
  if (game.d < o.d - range) return null
  return o.kind === 'boss' ? { x: W / 2, y: screenY(o.d) - 50, spread: 30 } : { x: W / 2, y: screenY(o.d) - GIANT / 2, spread: 40 }
}

// 총알이 맞을 때마다 맞은 자리에 불티, − 문·통이 + 로 뒤집히면 알린다
function watchHits(now) {
  if (game.won || game.over) return
  const o = current(game)
  const aim = aimTarget()
  let count = 0
  let holder = o
  let flipAt = Infinity
  if (o.kind === 'gate') {
    const cell = o.cells[cellAt(o, game.x)]
    holder = cell
    if (cell.guard && !cell.passed) {
      count = killed(game, o, cell)
      flipAt = cell.guard
    } else {
      count = gateHit(game, cell)
      flipAt = cell.op === '-' ? (cell.lo !== undefined ? cell.hi : cell.v) : Infinity
      if (cell.guard) holder = { get uiK() { return cell.uiG }, set uiK(v) { cell.uiG = v } } // 통을 지난 뒤 − 칸 셈은 따로
    }
  } else {
    count = killed(game, o)
  }
  const before = holder.uiK ?? 0
  if (count > before && aim) {
    for (let k = 0; k < Math.min(2, count - before); k++) {
      spark(aim.x + (aim.spread ? (Math.random() - 0.5) * aim.spread : 0), aim.y, now)
    }
    if (o.kind === 'gate') (o.cells[cellAt(o, game.x)]).uiHitAt = now
    else o.uiHitAt = now
    if (before <= flipAt && count > flipAt) {
      Sound.play('flip')
      fx.push({ kind: 'float', t0: now, dur: 900, x: aim.x, y: aim.y - 18, text: t('+로 뒤집혔어요'), color: LOOK.good })
      burst(aim.x, aim.y, LOOK.good, now, 12, '✨')
    }
  }
  holder.uiK = count
}

function drawHud() {
  // 위: 걸어온 길 막대 + 대장 성 체력 알약 배지 (뒤 풍경과 안 겹쳐 보이게 띠를 깐다)
  const band = ctx.createLinearGradient(0, 0, 0, 58)
  band.addColorStop(0, LOOK.sky)
  band.addColorStop(0.7, LOOK.sky)
  band.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = band
  ctx.globalAlpha = 0.88
  ctx.fillRect(0, 0, W, 58)
  ctx.globalAlpha = 1
  const p = clamp01(game.d / game.length)
  roundRect(12, 10, W - 24, 7, 3.5)
  ctx.fillStyle = LOOK.line
  ctx.fill()
  roundRect(12, 10, Math.max(7, (W - 24) * p), 7, 3.5)
  ctx.fillStyle = LOOK.flag
  ctx.fill()
  // 종이 비행기가 진행 끝에 앉는다
  const px = 12 + (W - 24) * p
  ctx.fillStyle = LOOK.cream
  ctx.beginPath()
  ctx.moveTo(px - 7, 17)
  ctx.lineTo(px + 9, 8)
  ctx.lineTo(px + 2, 19)
  ctx.lineTo(px - 1, 14)
  ctx.closePath()
  ctx.fill()
  const lf = luckFrom()
  if (lf < game.length) {
    ctx.fillStyle = LOOK.luck
    ctx.fillRect(12 + (W - 24) * (lf / game.length), 6, 2, 15)
  }
  const b = game.boss
  const str = t('대장 성 체력 {hp}', { hp: bossText() })
  ctx.font = `800 13px ${FONT}`
  const w = ctx.measureText(str).width + 22
  roundRect(W - 12 - w, 24, w, 25, 12.5)
  ctx.fillStyle = LOOK.cream
  ctx.fill()
  text(str, W - 12 - w / 2, 37, 13, b.lo !== undefined && b.real === undefined ? LOOK.luckBg : LOOK.badBg, 800)
  if (game.d >= lf && !game.won && !game.over) {
    roundRect(12, 24, 78, 25, 12.5)
    ctx.fillStyle = LOOK.luckBg
    ctx.fill()
    text(t('운 구간'), 51, 37, 13, LOOK.luckInk, 800)
  }
}

function drawFx(now, kind) {
  for (const f of fx) {
    if (f.kind !== kind || now < f.t0) continue
    const p = (now - f.t0) / f.dur
    if (kind === 'float') {
      ctx.globalAlpha = 1 - clamp01((p - 0.5) / 0.5)
      const pop = p < 0.15 ? 0.7 + 2 * p : 1
      ctx.lineWidth = 4
      ctx.strokeStyle = LOOK.sky
      ctx.lineJoin = 'round'
      ctx.font = `800 ${Math.round((f.big ? 26 : 17) * pop)}px ${FONT}`
      ctx.textAlign = 'center'
      ctx.strokeText(f.text, f.x, f.y - ease(p) * 34)
      text(f.text, f.x, f.y - ease(p) * 34, Math.round((f.big ? 26 : 17) * pop), f.color)
      ctx.globalAlpha = 1
    } else if (kind === 'ring') {
      ctx.globalAlpha = 1 - p
      ctx.lineWidth = 4 * (1 - p) + 1
      ctx.strokeStyle = f.color
      ctx.beginPath()
      ctx.ellipse(f.x, f.y, 20 + 60 * ease(p), 14 + 40 * ease(p), 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.globalAlpha = 1
    } else if (kind === 'boom') {
      ctx.globalAlpha = p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4
      if (EMOJI) emoji(ICON.boom, f.x, f.y, 44 * f.size, 0.6 + 0.6 * ease(p * 1.6))
      else {
        ctx.fillStyle = LOOK.bullet
        ctx.beginPath()
        ctx.arc(f.x, f.y, 26 * f.size * ease(p * 1.6), 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    } else {
      ctx.globalAlpha = p < 0.85 ? 1 : 1 - (p - 0.85) / 0.15
      const boxH = f.sub ? 92 : 64
      const cy = H * 0.36
      roundRect(24, cy - boxH / 2, W - 48, boxH, 16)
      ctx.fillStyle = LOOK.shade
      ctx.fill()
      text(f.text, W / 2, f.sub ? cy - 16 : cy, 28, LOOK.gold)
      if (f.sub) fitText(f.sub, W / 2, cy + 20, 14, W - 70, LOOK.soft, 600)
      ctx.globalAlpha = 1
    }
  }
  if (kind !== 'sparks') return
  for (const s of sparks) {
    const q = (now - s.t0) / 1000
    if (q < 0) continue
    ctx.globalAlpha = 1 - clamp01((now - s.t0) / s.dur)
    const x = s.x + s.vx * q
    const y = s.y + s.vy * q + 260 * q * q
    if (s.glyph && EMOJI) emoji(s.glyph, x, y, 14)
    else {
      ctx.fillStyle = s.color
      const z = s.size ?? 5
      ctx.fillRect(x - z / 2, y - z / 2, z, z)
    }
    ctx.globalAlpha = 1
  }
}

function cover(alpha, title, lines, action, actionColor) {
  ctx.globalAlpha = alpha
  roundRect(4, 4, W - 8, H - 8, 12)
  ctx.fillStyle = LOOK.shade
  ctx.fill()
  const top = H / 2 - 40 - lines.length * 12
  text(title, W / 2, top, 30, LOOK.ink)
  lines.forEach((line, k) => fitText(line, W / 2, top + 42 + k * 26, 15, W - 60, LOOK.soft, 600))
  if (action) {
    const y = top + 60 + lines.length * 26
    ctx.font = `800 17px ${FONT}`
    const w = ctx.measureText(action).width + 44
    roundRect(W / 2 - w / 2, y, w, 44, 22)
    ctx.fillStyle = actionColor
    ctx.fill()
    text(action, W / 2, y + 22, 17, '#ffffff')
  }
  ctx.globalAlpha = 1
}

const secOf = () => Math.round(game.length / speedOf(game.level, 'normal'))

function drawStart() {
  if (is90()) {
    const easy = shell.isEasy()
    const lines = [
      t('1단계부터 · {s}초 동안 단계를 이어 가요', { s: easy ? Math.round(90 * 1.35) : 90 }),
      t('중간 보스 +{mid} · 성 함락 +{castle} · 전멸 −{wipe}', { mid: SCORE90.midBoss, castle: SCORE90.castle, wipe: SCORE90.wipe }),
      t('좌우로 끌어서 문을 고르세요'),
    ]
    return cover(1, t('90초 게임'), lines, t('눌러서 출발'), LOOK.flag)
  }
  const sub = news(game.level)
  const b = game.boss
  const lines = [
    t('대장 성 체력 {hp}', { hp: b.lo !== undefined ? `${b.lo}~${b.hi}` : b.hp }) + ' · ' + t('약 {s}초', { s: secOf() }),
    game.level === 1 ? t('좌우로 끌어서 문을 고르세요') : '',
    sub ? t('이 단계부터: {rules}', { rules: sub }) : '',
  ].filter(Boolean)
  cover(1, t('{n}단계', { n: game.level }), lines, t('눌러서 출발'), LOOK.good)
}

const endNote = () => t('병사 {n}명 남기고', { n: game.n })

function drawEnd(now) {
  const since = now - endAt
  if (is90() && run90?.finished) {
    const fade = clamp01((since - 300) / 250)
    if (fade <= 0) return
    const best = store.read(BEST90_KEY, 0)
    const lines = [
      t('90초 끝 · {n}단계까지', { n: game.level }),
      best > finalScore ? t('내 최고 {n}점', { n: num(best) }) : t('내 최고 기록이에요'),
    ]
    return cover(fade, t('{n}점', { n: num(finalScore) }), lines, since > END_MS && t('눌러서 한 번 더'), LOOK.flag)
  }
  const fade = clamp01((since - (game.won ? END_MS : 300)) / 250)
  if (fade <= 0) return
  const ready = since > END_MS
  if (game.over) {
    const lines = is90()
      ? [t('전멸 −{n}점 · 같은 단계를 처음부터', { n: SCORE90.wipe })]
      : [t('같은 길을 처음부터 다시 갑니다')]
    if (clash && clash.kind === game.why) lines.unshift(t('부딪칠 때 병사 {mine} · 상대 {theirs}', clash))
    return cover(fade, t(WHY[game.why] ?? WHY.gate), lines, !is90() && ready && t('눌러서 다시'), LOOK.soldierDark)
  }
  if (is90()) return // 통과 배너만 보여 주고 바로 다음 단계로 간다
  cover(fade, t('{n}단계 통과', { n: game.level }), [endNote()], ready && t('눌러서 다음 단계 →'), LOOK.flag)
}

// 공유 카드에 넣을 그림: 이 단계 길의 첫 화면 (늘 밝은 색)
function shot() {
  const cv = document.createElement('canvas')
  cv.width = W * 2
  cv.height = H * 2
  const keep = [ctx, LOOK, game, fx, sparks]
  snap = true
  try {
    ctx = cv.getContext('2d')
    ctx.setTransform(2, 0, 0, 2, 0, 0)
    LOOK = LIGHT
    game = createGame(keep[2].level, 'normal')
    game.d = Math.max(0, game.rows[0].d - 260)
    fx = []
    sparks = []
    drawField(performance.now())
  } finally {
    ;[ctx, LOOK, game, fx, sparks] = keep
    snap = false
  }
  return cv
}

function drawField(now) {
  drawRoad()
  // 먼 것부터 (위쪽부터) 그린다
  drawBoss(now)
  for (let k = game.rows.length - 1; k >= 0; k--) {
    const row = game.rows[k]
    if (row.d - game.d > H + 60) continue
    if (row.d < game.d - 80) break
    if (row.kind === 'gate') drawGate(row)
    else drawCrowd(row, now)
  }
  drawSquad(now)
  drawFx(now, 'sparks')
  drawHud()
}

function draw(now) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, W, H)
  const sq = (now - shake.t0) / shake.dur
  if (sq >= 0 && sq < 1) {
    const a = shake.amp * (1 - sq)
    ctx.setTransform(dpr, 0, 0, dpr, (Math.random() - 0.5) * 2 * a * dpr, (Math.random() - 0.5) * 2 * a * dpr)
  }
  drawField(now)
  drawFx(now, 'ring')
  drawFx(now, 'boom')
  drawFx(now, 'float')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  // 다쳤을 때 가장자리가 붉게 번쩍
  const fq = (now - flash.t0) / 300
  if (flash.color && fq >= 0 && fq < 1 && !calm()) {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75)
    g.addColorStop(0, 'rgba(0,0,0,0)')
    g.addColorStop(1, flash.color)
    ctx.globalAlpha = 0.45 * (1 - fq)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)
    ctx.globalAlpha = 1
  }
  if (!started) drawStart()
  else if (game.won || game.over || (is90() && run90?.finished)) drawEnd(now)
  else if (game.level === 1 && game.d < game.rows[0].d - 200) {
    ctx.font = `700 13px ${FONT}`
    const s = t('좌우로 끌어서 문을 고르세요')
    const w = ctx.measureText(s).width + 28
    roundRect(W / 2 - w / 2, H - 40, w, 26, 13)
    ctx.fillStyle = LOOK.shade
    ctx.fill()
    text(s, W / 2, H - 27, 13, LOOK.soft, 700)
  }
  drawFx(now, 'banner')
  // 어느 판이 도는지 알 수 있게 왼쪽 아래 구석에 작게
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.font = `700 10px ${FONT}`
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = LOOK.soft
  ctx.globalAlpha = 0.85
  ctx.fillText(`v${VERSION}`, 6, H - 6)
  ctx.globalAlpha = 1
}

/* ---------- 돌리기 ---------- */

function tick(now) {
  if (!last) last = now
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  if (!playing() || document.hidden) return
  const dir = (keys.has('ArrowLeft') || keys.has('KeyA') ? -1 : 0) + (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0)
  if (dir) {
    target = Math.max(ROAD_L, Math.min(ROAD_R, game.x + dir * LAT_SPEED * 0.12))
    drag = null
  }
  acc += dt * (shell.isEasy() ? 0.7 : 1)
  while (acc >= STEP && !game.won && !game.over) {
    acc -= STEP
    react(step(game, STEP, target), now)
  }
  watchHits(now)
  if (!luckSaid && game.d >= luckFrom() && !game.won && !game.over) {
    luckSaid = true
    Sound.play('luck')
    shell.setTempo((shell.isEasy() ? 0.84 : 1) * 1.15)
    popBadge(canvas.parentElement, `🎲 ${t('운 구간!')}`, { tone: 'coral' })
    fx.push({ kind: 'banner', t0: now, dur: 1500, text: t('운 구간!'), sub: t('숫자가 폭으로만 보여요. 운도 실력') })
  } else if (game.boss && game.boss.d > 0) {
    const prog = Math.min(1, Math.max(0, game.d / game.boss.d))
    shell.setTempo((shell.isEasy() ? 0.84 : 1) * (1 + prog * 0.14))
  }
  showBar()
}

function frame(now) {
  tick(now)
  if (is90() && started && run90 && !run90.finished) {
    if (remainingMs(ninety, now) <= 0) finish90(now)
    else if (pendingNextAt && now >= pendingNextAt) advance90()
    else if (pendingRestartAt && now >= pendingRestartAt) restartStage90()
  }
  if (is90()) ninetyBar.update(ninety, now, t('{n}점', { n: num(run90?.finished ? finalScore : score90Now()) }))
  if (!share.shown && now - endAt > END_MS) {
    if (is90() && run90?.finished)
      share.show({ mode, headline: t('{n}점', { n: num(finalScore) }), detail: t('90초 끝 · {n}단계까지', { n: game.level }), shot })
    else if (!is90() && game.won) share.show({ mode, headline: t('{n}단계 통과', { n: game.level }), detail: endNote(), shot })
  }
  if (fx.length) fx = fx.filter((f) => now - f.t0 < f.dur)
  if (sparks.length) sparks = sparks.filter((s) => now - s.t0 < s.dur)
  const ending = (game.won || game.over || (is90() && run90?.finished)) && now - endAt < END_MS + 300
  if (dirty || playing() || fx.length || sparks.length || ending || now - shake.t0 < shake.dur || now - flash.t0 < 300) {
    draw(now)
    dirty = false
  }
  requestAnimationFrame(frame)
}

document.addEventListener('visibilitychange', () => {
  last = 0
})
new MutationObserver(() => {
  LOOK = isDark() ? DARK : LIGHT
  dirty = true
}).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
window.addEventListener('resize', resize)
resize()
start(game)
if (is90()) say(t('90초 게임. 화면을 누르면 시작'))
else if (jumped || !askResume()) sayLevel()
requestAnimationFrame(frame)
hall.show('90s')
