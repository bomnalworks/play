// 봄날 리버시 - 화면·입력 (규칙과 컴퓨터 상대는 logic.js)
//
// 메인 모드는 90초: 둘 곳을 누르면 90초 카운트다운(js/ninety.js)이 돌고, 한 판을 그 안에 둔다.
// 나는 흑(먼저 두기)으로 고정하고, 시간이 다 되면 자동 패배가 아니라 그 시점 돌 수로 판정한다.
// 끝나면 '90s' 리그(명예의 전당)에 점수를 올린다. 여유모드는 시간이 35% 늘어나고
// 글로벌 순위에서는 빠진다 (기존 정책). 90초에서는 되돌리기가 없다 (점수 공정성).
// 연습 모드(기존 보통·전문가)는 순위 제외: 난이도·내 돌을 골라 두고, 전적은 이 브라우저에만 남는다.
import { track, store } from '../../js/browser.js'
import { createSound, bindSoundButton, FANFARE, GO, TIME_UP } from '../../js/sound.js'
import { celebrate } from '../../js/celebrate.js'
import { mountAd } from '../../js/ad.js'
import { createHall } from '../../js/scores.js'
import { createRecord } from '../../js/record.js'
import { createShare } from '../../js/share.js'
import { createShell } from '../../js/shell.js'
import { popBadge, shakeEl } from '../../js/fx.js'
import { makeT, num } from '../../js/lang.js'
import * as dicts from './strings.js'
import { createTimer, startTimer, pauseTimer, timerMs, isRunning } from '../../js/timer.js'
import { createNinety, startNinety, pauseNinety, remainingMs, remainingSec, mountNinetyBar } from '../../js/ninety.js'
import {
  BLACK, WHITE, other, LEVELS, LEVEL_NAME,
  createGame, play, legalMoves, score, undoTo, canUndoTo, winner, chooseMove, moveSeconds, timeOut,
  CPU90, timeUpByCount, score90,
} from './logic.js'

const PREF_KEY = 'bomnal-reversi-pref-v1'
const RECORD_KEY = 'bomnal-reversi-record-v1' // 연습 보통 전적 (예전부터 쓰던 이름 그대로)
const EXPERT_RECORD_KEY = 'bomnal-reversi-expert-record-v1'
const MODE_KEY = 'bomnal-reversi-mode-v1' // '90s' | 'practice' (예전 normal·expert 값은 메인인 90초로 연다)
const EXPERT_KEY = 'bomnal-reversi-expert-v1' // 연습에서 전문가(한 수 제한 시간)를 켰는지
const BEST90_KEY = 'bomnal-reversi-90-best-v1' // 90초 최고 점수
const LOW_MS = 3000 // 연습 전문가: 남은 시간이 이보다 적으면 시계가 빨개진다
const SOUND_KEY = 'bomnal-reversi-sound-v1'
// 연습: 컴퓨터가 바로 두면 무엇이 뒤집혔는지 볼 틈이 없다. 고급은 생각하는 데 이미 시간이 걸려 짧게 둔다.
// 90초는 logic.js CPU90 (대기 200ms·탐색 예산 250ms)
const WAIT_MS = { easy: 500, normal: 500, hard: 150 }
const CELEBRATE_MS = 2600

const TUNES = {
  place: [[660, 0.05, 0]],
  cpu: [[440, 0.05, 0]],
  pass: [[330, 0.08, 0], [262, 0.1, 100]],
  win: FANFARE,
  lose: [[392, 0.15, 0], [330, 0.15, 170], [262, 0.32, 340]],
  draw: [[523, 0.1, 0], [523, 0.16, 140]],
  go: GO,
  over: TIME_UP,
}

const t = makeT(dicts)
const COLOR_NAME = { [BLACK]: t('흑'), [WHITE]: t('백') }
// 난이도 이름 (logic.js LEVEL_NAME 을 이 페이지 언어로)
const LEVEL_LABEL = Object.fromEntries(LEVELS.map((lv) => [lv, t(LEVEL_NAME[lv])]))

const $ = (sel) => document.querySelector(sel)
const boardBox = $('#board')
const levelBox = $('#levels')
const sideBox = $('#sides')
const countBlack = $('#count-black')
const countWhite = $('#count-white')
const shareBlack = $('#share-black')
const turnBox = $('#turn')
const noteBox = $('#note')
const recordBox = $('#record')
const newBtn = $('#new')
const undoBtn = $('#undo')
const hintBtn = $('#hints')
const soundBtn = $('#sound')
const confetti = $('#confetti')
const modeBtns = { '90s': $('#mode-90'), practice: $('#mode-practice') }
const expertBtn = $('#mode-expert')
const clockBox = $('#clock')
const ninetyBox = $('#ninety')
const ninetyBar = mountNinetyBar(ninetyBox)

const Sound = createSound(SOUND_KEY, TUNES)
// 명예의 전당은 90초 리그('90s' 판)만 쓴다. 연습은 글로벌 순위 제외
const hall = createHall('reversi')

const pref = { level: 'normal', side: BLACK, hints: true, ...store.read(PREF_KEY, {}) }
if (!LEVELS.includes(pref.level)) pref.level = 'normal'
if (pref.side !== WHITE) pref.side = BLACK
let mode = store.read(MODE_KEY, '90s') === 'practice' ? 'practice' : '90s'
let expert = store.read(EXPERT_KEY, false) === true // 연습 전문가 여부
const is90 = () => mode === '90s'
// 지금 판의 성격: '90s' · 'normal' 연습 보통 · 'expert' 연습 전문가
const flavor = () => (is90() ? '90s' : expert ? 'expert' : 'normal')
const prefix = () => ({ '90s': 'reversi_90', normal: 'reversi', expert: 'reversi_expert' })[view.flavor] // 방문 통계 이름

// 연습 난이도별 전적·연승 (/js/record.js) - 보통·전문가 따로 (#record-here, #record-here-expert)
const records = {
  normal: createRecord(RECORD_KEY, LEVELS, LEVEL_LABEL),
  expert: createRecord(EXPERT_RECORD_KEY, LEVELS, LEVEL_LABEL, { anchor: 'record-here-expert', title: t('내 전적 · 전문가') }),
}
const normalHere = $('#record-here') // 연습 모드에 맞는 표만 보인다
const expertHere = $('#record-here-expert')
// 지금 그 난이도의 전문가 연승 수
const expertStreak = (level) => records.expert.streak(level)

// 판이 끝나면 내 기록을 이미지로 공유 (/js/share.js) - 판 위에 단추가 뜬다
const share = createShare({ wrap: boardBox.parentElement, game: t('봄날 리버시'), path: '/games/reversi/' })
const shell = createShell({
  gameId: 'reversi',
  onAccessibilityChange: (state) => {
    // 90초 도중에 여유모드를 켜면 남은 판 전체를 35% 늘리고 순위에서는 뺀다 (다른 90초 게임과 같은 방식)
    if (!state.easyMode || !is90() || !view.started || view.finished || view.extended) return
    view.ninety.durationMs = Math.round(view.ninety.durationMs * 1.35)
    view.easyRun = true
    view.extended = true
  },
})
const turnSecs = (streak) => moveSeconds(streak) * (shell.isEasy() ? 1.35 : 1)

const view = {
  game: null,
  thinking: false,
  cpuTimer: 0,
  started: false, // 연습: 이번 판에 내가 한 수라도 뒀는지 · 90초: 시계가 돌기 시작했는지
  flavor: '90s', // 이 판을 연 성격 (판 도중에 모드를 바꾸면 새 판이 열린다)
  level: pref.level,
  side: BLACK, // 이 판에서 내 돌 (90초는 흑 고정, 연습은 고른 돌)
  ninety: createNinety(), // 90초 카운트다운
  waiting: false, // 90초 '둘 곳을 눌러 시작'을 기다리는 중
  finished: false, // 90초가 끝났다
  easyRun: false, // 여유모드로 늘린 90초 판 (글로벌 순위 제외)
  extended: false,
}

// 연습 전문가 시계: 내 차례마다 가득 채워 다시 잰다. 컴퓨터 차례·넘기는 차례에는 서 있다.
// 페이지를 연 뒤 한 번도 누르지 않았으면 돌지 않는다 (열자마자 시간이 가지 않게). 탭을 가리면 멈춘다
const turn = { clock: null, limit: 0 }
let armed = false
let raf = 0 // 연습 전문가 시계 프레임
let raf90 = 0 // 90초 카운트다운 프레임

const cpu = () => other(view.side)

/* ---------- 판·버튼 만들기 (한 번만) ---------- */

const cells = []
const discs = []
const shown = new Array(64).fill(-1) // 칸마다 지금 그려 둔 돌 색 - 색이 바뀐 칸만 다시 칠한다
for (let i = 0; i < 64; i++) {
  const cell = document.createElement('button')
  cell.type = 'button'
  cell.className = 'rv-cell'
  const disc = document.createElement('span')
  disc.hidden = true
  cell.appendChild(disc)
  cell.addEventListener('click', () => humanMove(i))
  boardBox.appendChild(cell)
  cells.push(cell)
  discs.push(disc)
}

function optionButtons(box, items, onPick) {
  return items.map(([value, label]) => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'opt rv-opt'
    btn.textContent = label
    btn.addEventListener('click', () => onPick(value))
    box.appendChild(btn)
    return { value, btn }
  })
}

// 90초가 도는 동안에는 난이도를 바꾸지 않는다 (판이 끊기고 점수 조건이 바뀐다)
const runRunning = () => is90() && view.started && !view.finished
const levelButtons = optionButtons(levelBox, LEVELS.map((lv) => [lv, LEVEL_LABEL[lv]]), (lv) => {
  if (runRunning()) return
  pref.level = lv
  store.write(PREF_KEY, pref)
  newGame()
})
const sideButtons = optionButtons(sideBox, [[BLACK, t('흑 (먼저)')], [WHITE, t('백 (나중)')]], (side) => {
  pref.side = side
  store.write(PREF_KEY, pref)
  newGame()
})

function setMode(next) {
  if (next === mode) return
  mode = next
  store.write(MODE_KEY, mode)
  newGame()
  hall.show('90s')
}
modeBtns['90s'].addEventListener('click', () => setMode('90s'))
modeBtns.practice.addEventListener('click', () => setMode('practice'))
expertBtn.addEventListener('click', () => {
  expert = !expert
  store.write(EXPERT_KEY, expert)
  newGame()
})

/* ---------- 한 판 흐름 ---------- */

function newGame() {
  clearTimeout(view.cpuTimer)
  stopClock()
  cancelAnimationFrame(raf90)
  share.hide()
  // 연습: 한 수라도 둔 판을 끝내지 않고 버리면 그 판 난이도의 연승을 끊는다 (난이도·모드를 바꿔 새 판이 열릴 때도)
  if (view.flavor !== '90s' && view.started && view.game && !view.game.over) records[view.flavor].quit(view.level)
  view.flavor = flavor()
  view.level = pref.level
  view.side = is90() ? BLACK : pref.side // 90초는 전원 같은 조건 - 나는 흑, 먼저 둔다
  view.game = createGame()
  view.thinking = false
  view.started = false
  view.finished = false
  view.easyRun = false
  view.extended = false
  view.ninety = createNinety()
  view.waiting = is90()
  const level = LEVEL_LABEL[pref.level]
  const color = COLOR_NAME[view.side]
  if (is90()) {
    note([`${level} · ${t('90초 - 둘 곳을 눌러 시작하세요')}`, t('나는 {color} - 먼저 두세요', { color })].join(' · '))
    render()
    ninetyBar.update(view.ninety, performance.now(), '')
    return
  }
  note([
    view.flavor === 'expert' ? t('전문가 {level} 컴퓨터와 한 판', { level }) : t('{level} 컴퓨터와 한 판', { level }),
    view.flavor === 'expert' && t('한 수 {s}초', { s: turnSecs(expertStreak(pref.level)).toFixed(1) }),
    view.side === BLACK ? t('나는 {color} - 먼저 두세요', { color }) : t('나는 {color}', { color }),
  ].filter(Boolean).join(' · '))
  render()
  if (view.game.turn === cpu()) cpuTurn()
  else startClock()
}

// 90초 시작 (첫 수를 두는 순간)
function beginRun() {
  view.waiting = false
  view.started = true
  view.easyRun = shell.isEasy()
  view.extended = view.easyRun
  view.ninety = createNinety(view.easyRun ? Math.round(90_000 * 1.35) : 90_000)
  startNinety(view.ninety, performance.now())
  track(`${prefix()}_start`)
  Sound.play('go')
  cancelAnimationFrame(raf90)
  raf90 = requestAnimationFrame(tick90)
}

// 지금 이대로 끝나면 받을 점수 (막대에 보여 준다 - 가만히 있으면 남은 시간 보너스가 줄어드는 게 보인다)
function projectedScore(now) {
  const { black, white } = score(view.game.board)
  const mine = view.side === BLACK ? black : white
  const theirs = view.side === BLACK ? white : black
  const result = mine === theirs ? 'd' : mine > theirs ? 'w' : 'l'
  return score90(result, view.level, mine, remainingSec(view.ninety, now))
}

function tick90(now) {
  if (!is90() || view.finished) return
  ninetyBar.update(view.ninety, now, t('{n}점', { n: num(projectedScore(now)) }))
  if (remainingMs(view.ninety, now) <= 0) return finish90(true)
  raf90 = requestAnimationFrame(tick90)
}

function humanMove(i) {
  const game = view.game
  if (!game || game.over || view.thinking || game.turn !== view.side) return
  if (is90()) {
    if (view.finished) return
    if (!view.waiting && remainingMs(view.ninety, performance.now()) <= 0) return finish90(true)
    // 둘 수 있는 자리를 눌렀을 때만 시계가 돌기 시작한다
    if (view.waiting && !legalMoves(game.board, view.side).includes(i)) return
  }
  const before = score(game.board)
  if (!play(game, i)) return
  if (is90() && view.waiting) beginRun()
  stopClock()
  if (!is90() && !view.started) {
    view.started = true
    track(`${prefix()}_start`)
  }
  const after = score(game.board)
  const flipped = (view.side === BLACK ? after.black - before.black : after.white - before.white) - 1
  if (flipped >= 3) {
    popBadge(boardBox.parentElement, t('+{n} 뒤집기!', { n: flipped }), { tone: flipped >= 5 ? 'coral' : 'gold' })
    shakeEl(boardBox)
  }
  Sound.play('place')
  render(true)
  next()
}

// 한 수 둔 뒤 다음 차례를 정한다. 넘긴 차례가 있으면 알린다.
function next() {
  const game = view.game
  if (game.over) {
    finish()
    return
  }
  if (game.turn === view.side) {
    if (game.passed === cpu()) {
      Sound.play('pass')
      note(t('컴퓨터가 둘 곳이 없어요. 한 번 더 두세요.'))
    } else {
      note('')
    }
    render()
    startClock()
  } else {
    if (game.passed === view.side) {
      Sound.play('pass')
      note(t('둘 곳이 없어 차례를 넘깁니다.'))
    }
    cpuTurn()
  }
}

function cpuTurn() {
  const game = view.game
  view.thinking = true
  render()
  // 생각 중이라는 글자가 먼저 그려지도록 한 박자 쉬고 계산한다
  view.cpuTimer = setTimeout(() => {
    if (view.game !== game || game.turn !== cpu()) return // 그사이 새 판·되돌리기
    view.thinking = false
    if (is90() && (view.finished || remainingMs(view.ninety, performance.now()) <= 0)) {
      // 컴퓨터가 두기 전에 시간이 다 됐다 - 지금 돌 수로 판정한다
      if (!view.finished) finish90(true)
      return
    }
    play(game, chooseMove(game.board, game.turn, view.level, is90() ? { budgetMs: CPU90.budgetMs } : {}))
    Sound.play('cpu')
    render(true)
    next()
  }, is90() ? CPU90.waitMs[view.level] : WAIT_MS[view.level])
}

/* ---------- 연습 전문가 시계 ---------- */

function startClock() {
  if (view.flavor !== 'expert' || view.game.over) return showClock()
  turn.limit = turnSecs(expertStreak(view.level)) * 1000
  turn.clock = createTimer()
  if (armed && !document.hidden) startTimer(turn.clock, performance.now())
  cancelAnimationFrame(raf)
  raf = requestAnimationFrame(tick)
}

function stopClock() {
  turn.clock = null
  cancelAnimationFrame(raf)
  showClock()
}

function tick(now) {
  if (!turn.clock) return
  const left = turn.limit - timerMs(turn.clock, now)
  showClock(left)
  if (left <= 0) return timeUp()
  raf = requestAnimationFrame(tick)
}

// 연습 전문가: 시간이 다 됐다 - 돌 수와 상관없이 이 판은 진다
function timeUp() {
  stopClock()
  if (!timeOut(view.game, view.side)) return
  if (!view.started) {
    view.started = true // 내 차례를 놓친 것도 한 판으로 센다
    track(`${prefix()}_start`)
  }
  finish()
}

// 남은 시간 (10초 아래는 소수 한 자리). 시계가 서 있으면 다음 내 차례에 받을 시간을 보여 준다
// 매 프레임 불리므로 글자·빨강이 그대로면 DOM 을 건드리지 않는다
let shownClock = ''
function showClock(left) {
  const hide = flavor() !== 'expert'
  if (clockBox.hidden !== hide) clockBox.hidden = hide
  if (hide) return
  const running = turn.clock && isRunning(turn.clock)
  const ms = Math.max(0, left ?? (turn.clock ? turn.limit - timerMs(turn.clock, performance.now()) : turnSecs(expertStreak(pref.level)) * 1000))
  const text = t('⏱ {s}초', { s: ms < 10000 ? (ms / 1000).toFixed(1) : Math.ceil(ms / 1000) })
  const low = !!running && ms < LOW_MS
  if (text + low === shownClock) return
  shownClock = text + low
  clockBox.textContent = text
  clockBox.classList.toggle('low', low)
}

// 처음 누른 때부터 연습 전문가 시계를 돌린다
function arm() {
  if (armed) return
  armed = true
  if (turn.clock && !document.hidden) startTimer(turn.clock, performance.now())
}
document.addEventListener('pointerdown', arm, true)
document.addEventListener('keydown', arm, true)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (turn.clock) pauseTimer(turn.clock, performance.now())
    if (is90() && view.started && !view.finished) pauseNinety(view.ninety, performance.now())
  } else {
    if (armed && turn.clock) startTimer(turn.clock, performance.now())
    if (is90() && view.started && !view.finished) {
      startNinety(view.ninety, performance.now())
      cancelAnimationFrame(raf90)
      raf90 = requestAnimationFrame(tick90)
    }
  }
})

/* ---------- 판 끝 ---------- */

const RESULT_NAME = { w: t('승리'), d: t('무승부'), l: t('패배') }
const resultOf = (game) => {
  const w = winner(game)
  return w === 0 ? 'd' : w === view.side ? 'w' : 'l'
}
const countsOf = (game) => {
  const { black, white } = score(game.board)
  return view.side === BLACK ? { mine: black, theirs: white } : { mine: white, theirs: black }
}

function finish() {
  if (is90()) return finish90(false)
  const game = view.game
  view.thinking = false
  stopClock()
  const { mine, theirs } = countsOf(game)
  const result = resultOf(game)

  if (view.started) {
    records[view.flavor].add(view.level, result)
    track(`${prefix()}_end`)
  }
  showShare(result, mine, theirs)

  if (game.loser) {
    note(t('시간이 다 됐어요. 졌어요 ({mine} : {theirs}) - 새 판으로 다시 해 보세요.', { mine, theirs }))
    Sound.play('lose')
  } else if (result === 'w') {
    note(t('이겼어요! {mine} : {theirs}', { mine, theirs }))
    Sound.play('win')
    celebrate(confetti, { duration: CELEBRATE_MS })
  } else if (result === 'l') {
    note(t('졌어요. {mine} : {theirs} - 새 판으로 다시 해 보세요.', { mine, theirs }))
    Sound.play('lose')
  } else {
    note(t('비겼어요. {mine} : {theirs}', { mine, theirs }))
    Sound.play('draw')
  }
  render()
}

// 90초가 끝났다 (판이 먼저 끝났거나, 시간이 다 돼 돌 수로 판정). 점수를 90초 리그에 올린다
function finish90(byTime) {
  if (view.finished || !view.game) return
  const game = view.game
  view.finished = true
  view.thinking = false
  clearTimeout(view.cpuTimer)
  stopClock()
  const now = performance.now()
  const leftSec = byTime ? 0 : remainingSec(view.ninety, now)
  pauseNinety(view.ninety, now)
  cancelAnimationFrame(raf90)
  if (byTime) timeUpByCount(game)
  const { mine, theirs } = countsOf(game)
  const result = resultOf(game)
  const points = score90(result, view.level, mine, leftSec)
  track(`${prefix()}_end`)
  if (byTime) Sound.play('over')
  if (result === 'w') {
    Sound.play('win')
    celebrate(confetti, { duration: CELEBRATE_MS })
  } else if (result === 'l') {
    Sound.play('lose')
  } else {
    Sound.play('draw')
  }
  if (Sound.on) navigator.vibrate?.([60, 40, 60])
  const best = store.read(BEST90_KEY, 0)
  const isBest = points > best
  if (isBest) store.write(BEST90_KEY, points)
  const headline = byTime
    ? result === 'w'
      ? t('90초 끝! 돌 수로 판정해 이겼어요 {mine} : {theirs} · {n}점', { mine, theirs, n: num(points) })
      : result === 'l'
        ? t('90초 끝! 돌 수로 판정해 졌어요 {mine} : {theirs} · {n}점', { mine, theirs, n: num(points) })
        : t('90초 끝! 돌 수로 판정해 비겼어요 {mine} : {theirs} · {n}점', { mine, theirs, n: num(points) })
    : result === 'w'
      ? t('이겼어요! {mine} : {theirs} · {n}점', { mine, theirs, n: num(points) })
      : result === 'l'
        ? t('졌어요. {mine} : {theirs} · {n}점', { mine, theirs, n: num(points) })
        : t('비겼어요. {mine} : {theirs} · {n}점', { mine, theirs, n: num(points) })
  note(headline + (isBest ? ` - ${t('최고 기록')}` : '') + ` · ${t('새 판을 누르면 다시 시작')}`)
  const board = game.board.slice()
  share.show({
    mode: '90s',
    headline: t('{n}점', { n: num(points) }),
    detail: [
      t('{level} {result} {mine} : {theirs}', { level: LEVEL_LABEL[view.level], result: RESULT_NAME[result], mine, theirs }),
      game.byCount && t('돌 수로 판정'),
      view.easyRun && t('여유모드'),
    ].filter(Boolean).join(' · '),
    shot: () => boardShot(board),
  })
  if (points >= 1) {
    // 여유모드로 늘린 판은 내 기기 기록만 (다른 90초 게임과 같은 방식 - 켜진 채면 hall.offer 가 알아서 뺀다)
    if (view.easyRun && !shell.isEasy()) {
      shell.saveLocalRank('90s', { score: points, display: t('{n}점', { n: num(points) }), label: t('여유모드') })
    } else hall.offer('90s', points)
  }
  render()
  ninetyBar.update(view.ninety, performance.now(), t('{n}점', { n: num(points) }))
}

/* ---------- 기록 공유 (연습) ---------- */

function showShare(result, mine, theirs) {
  const game = view.game
  const level = view.level
  const line = records[view.flavor].summary(level) // "12전 9승 2무 1패 · 3연승 중"
  const limit = view.flavor === 'expert' && t('한 수 {s}초', { s: (turn.limit / 1000 || turnSecs(0)).toFixed(1) })
  const detail = [game.loser && t('시간 초과'), limit, line].filter(Boolean).join(' · ')
  const board = game.board.slice()
  share.show({ mode: view.flavor, headline: t('{level} {result} {mine} : {theirs}', { level: LEVEL_LABEL[level], result: RESULT_NAME[result], mine, theirs }), detail, shot: () => boardShot(board) })
}

// 공유 카드에 넣을 끝난 판 (판만, 화면의 판 색 그대로 - 짙은 초록 펠트·크림 백돌)
function boardShot(board) {
  const S = 60 // 칸 한 변
  const B = 8 // 테두리
  const size = S * 8 + B * 2
  const cv = document.createElement('canvas')
  cv.width = cv.height = size
  const ctx = cv.getContext('2d')
  ctx.fillStyle = '#22382D'
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 64; i++) {
    const x = B + (i & 7) * S
    const y = B + (i >> 3) * S
    ctx.fillStyle = '#2F4A3C'
    ctx.fillRect(x + 0.5, y + 0.5, S - 1, S - 1)
    const v = board[i]
    if (!v) continue
    const g = ctx.createRadialGradient(x + S * 0.38, y + S * 0.34, S * 0.04, x + S / 2, y + S / 2, S * 0.42)
    if (v === BLACK) {
      g.addColorStop(0, '#43534A')
      g.addColorStop(0.6, '#1E2B24')
    } else {
      g.addColorStop(0, '#FFFDF4')
      g.addColorStop(0.55, '#FAF3E3')
      g.addColorStop(1, '#E2D3B4')
    }
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(x + S / 2, y + S / 2, S * 0.41, 0, Math.PI * 2)
    ctx.fill()
  }
  return cv
}

function undoMove() {
  const game = view.game
  // 끝난 판은 무르지 않는다 - 전적에 이미 들어갔다. 90초·연습 전문가는 무르지 않는다
  // (90초는 점수 공정성, 전문가는 무르면 시계가 다시 차서 생각할 시간을 번다)
  if (!game || game.over || view.flavor !== 'normal' || !canUndoTo(game, view.side)) return
  clearTimeout(view.cpuTimer)
  undoTo(game, view.side)
  view.thinking = false
  note(t('한 수 물렀어요.'))
  render()
}

/* ---------- 그리기 ---------- */

function render(moved = false) {
  const game = view.game
  if (!game) return
  const myTurn = !game.over && !view.thinking && game.turn === view.side && !(is90() && view.finished)
  const open = new Set(myTurn ? legalMoves(game.board, view.side) : [])
  const flipped = new Set(moved ? game.flipped : [])
  const animate = []

  for (let i = 0; i < 64; i++) {
    const v = game.board[i]
    const cell = cells[i]
    const disc = discs[i]
    const anim = moved && (i === game.last || flipped.has(i))
    // 수를 둔 직후가 아닌 다시 그리기(차례 표시 등)에서는 돌고 있는 움직임(flip·drop)을 건드리지 않는다
    if (anim || shown[i] !== v) {
      disc.className = v ? `rv-disc ${v === BLACK ? 'black' : 'white'}` : '' // 지난 움직임도 같이 벗겨진다
      shown[i] = v
    }
    disc.hidden = !v
    if (anim) animate.push(i)

    cell.classList.toggle('can', open.has(i) && pref.hints)
    cell.classList.toggle('last', i === game.last)
    const where = t('{row}행 {col}열 {what}', { row: (i >> 3) + 1, col: (i & 7) + 1, what: v ? COLOR_NAME[v] : t('빈칸') })
    const label = open.has(i) && pref.hints ? `${where} · ${t('둘 수 있음')}` : where
    if (cell.getAttribute('aria-label') !== label) cell.setAttribute('aria-label', label)
  }
  if (animate.length) {
    // 같은 칸이 연달아 뒤집혀도 움직임이 다시 돌도록, 벗긴 상태를 한 번 그리게 한 뒤(레이아웃 한 번) 붙인다
    void boardBox.offsetWidth
    for (const i of animate) discs[i].classList.add(i === game.last ? 'drop' : 'flip')
  }

  const { black, white } = score(game.board)
  countBlack.querySelector('b').textContent = String(black)
  countWhite.querySelector('b').textContent = String(white)
  countBlack.classList.toggle('now', !game.over && game.turn === BLACK)
  countWhite.classList.toggle('now', !game.over && game.turn === WHITE)
  // 돌 비율 막대 (흑 몫) - 판이 얼마나 기울었는지 한눈에
  shareBlack.style.width = `${black + white ? (black / (black + white)) * 100 : 50}%`
  const who = (side) => (view.side === side ? t('나') : t('컴퓨터'))
  countBlack.setAttribute('aria-label', t('{color}({who}) {n}개', { color: COLOR_NAME[BLACK], who: who(BLACK), n: black }))
  countWhite.setAttribute('aria-label', t('{color}({who}) {n}개', { color: COLOR_NAME[WHITE], who: who(WHITE), n: white }))
  turnBox.textContent = game.over ? t('판 끝') : view.thinking ? t('컴퓨터가 생각 중…') : myTurn ? t('내 차례') : ''

  for (const { value, btn } of levelButtons) {
    btn.classList.toggle('on', value === pref.level)
    btn.disabled = runRunning()
  }
  for (const { value, btn } of sideButtons) btn.classList.toggle('on', value === pref.side)
  sideBox.hidden = is90() // 90초는 나는 흑 고정이라 고를 게 없다
  undoBtn.hidden = is90()
  undoBtn.disabled = game.over || view.flavor !== 'normal' || !canUndoTo(game, view.side)
  hintBtn.classList.toggle('on', pref.hints)
  hintBtn.setAttribute('aria-pressed', String(pref.hints))

  for (const [m, btn] of Object.entries(modeBtns)) btn.setAttribute('aria-pressed', String(m === mode))
  expertBtn.hidden = is90()
  expertBtn.setAttribute('aria-pressed', String(expert))
  ninetyBox.hidden = !is90()
  normalHere.hidden = mode !== 'practice' || expert
  expertHere.hidden = mode !== 'practice' || !expert

  if (is90()) {
    const best = store.read(BEST90_KEY, 0)
    recordBox.textContent = best ? t('90초 최고 {n}점', { n: num(best) }) : t('90초 최고 기록에 도전해 보세요')
  } else {
    recordBox.textContent = `${expert ? `${t('전문가')} ` : ''}${records[flavor()].show(pref.level)}`
  }
  if (!turn.clock) showClock()
}

const note = (text) => {
  noteBox.textContent = text
}

/* ---------- 버튼·자판 ---------- */

newBtn.addEventListener('click', newGame)
undoBtn.addEventListener('click', undoMove)
hintBtn.addEventListener('click', () => {
  pref.hints = !pref.hints
  store.write(PREF_KEY, pref)
  render()
})
bindSoundButton(soundBtn, Sound)

window.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.code === 'KeyZ') {
    e.preventDefault()
    undoMove()
    return
  }
  if (e.ctrlKey || e.altKey || e.metaKey) return
  if (e.code === 'KeyN') newGame()
  if (e.code === 'KeyM') soundBtn.click()
})

/* ---------- 시작 ---------- */

newGame()
hall.show('90s')
// 광고는 처음부터 게임과 놀이 방법 사이에 둔다 (/js/ad.js)
mountAd()
