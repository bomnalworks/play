// 봄날 틱택토 - 화면·입력 (규칙과 컴퓨터 상대는 logic.js)
//
// 메인 모드는 90초 연전 스프린트: 빈칸을 누르면 90초 카운트다운(js/ninety.js)이 돌고,
// 판이 끝나면 0.6초 뒤 다음 판이 저절로 열린다. 선공은 판마다 교대(첫 판은 사람),
// 한 수 6초를 넘기면 그 판은 패배다. 끝나면 '90s' 리그(명예의 전당)에 점수를 올린다.
// 여유모드는 시간이 35% 늘어나고 글로벌 순위에서는 빠진다 (기존 정책).
// 연습 모드(기존 보통·전문가)는 순위 제외: 난이도·먼저 두기를 골라 무제한으로 두고,
// 전적은 이 브라우저(localStorage)에만 남는다.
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
import { createNinety, startNinety, pauseNinety, remainingMs, mountNinetyBar } from '../../js/ninety.js'
import {
  EMPTY, O, X, LEVELS, LEVEL_NAME, createGame, play, chooseMove, moveSeconds, timeOut, winLine,
  SPRINT, createRun90, applyResult90,
} from './logic.js'

const PREF_KEY = 'bomnal-ttt-pref-v1'
const RECORD_KEY = 'bomnal-ttt-record-v1' // 연습 보통 전적 (예전부터 쓰던 이름 그대로)
const EXPERT_RECORD_KEY = 'bomnal-ttt-expert-record-v1'
const MODE_KEY = 'bomnal-ttt-mode-v1' // '90s' | 'practice' (예전 normal·expert 값은 메인인 90초로 연다)
const EXPERT_KEY = 'bomnal-ttt-expert-v1' // 연습에서 전문가(한 수 제한 시간)를 켰는지
const BEST90_KEY = 'bomnal-ttt-90-best-v1' // 90초 최고 점수
const SOUND_KEY = 'bomnal-ttt-sound-v1'
const CPU_WAIT_MS = 420 // 연습: 컴퓨터가 바로 두면 내 수가 그려지는 걸 볼 틈이 없다 (90초는 SPRINT.cpuMs)
const NEXT_AFTER_MS = { win: 3000, other: 1800 } // 연습 보통: 판이 끝나고 새 판이 저절로 시작될 때까지
const CELEBRATE_MS = 2200

const HUMAN = O
const CPU = X

const TUNES = {
  o: [[660, 0.05, 0]],
  x: [[440, 0.05, 0]],
  win: FANFARE,
  lose: [[392, 0.15, 0], [330, 0.15, 170], [262, 0.3, 340]],
  draw: [[523, 0.1, 0], [523, 0.16, 140]],
  go: GO,
  over: TIME_UP,
}

const SVG = {
  [O]: '<svg viewBox="0 0 100 100" class="o" aria-hidden="true"><circle cx="50" cy="50" r="36"/></svg>',
  [X]: '<svg viewBox="0 0 100 100" class="x" aria-hidden="true"><path d="M20 20 80 80"/><path d="M80 20 20 80"/></svg>',
}
const MARK_NAME = { [O]: '○', [X]: '✕' }

const t = makeT(dicts)
// 난이도 이름 (logic.js LEVEL_NAME 을 이 페이지 언어로)
const LEVEL_LABEL = Object.fromEntries(LEVELS.map((lv) => [lv, t(LEVEL_NAME[lv])]))

const $ = (sel) => document.querySelector(sel)
const boardBox = $('#board')
const levelBox = $('#levels')
const sideBox = $('#sides')
const noteBox = $('#note')
const recordBox = $('#record')
const newBtn = $('#new')
const soundBtn = $('#sound')
const confetti = $('#confetti')
const sessionBox = { w: $('#s-win'), d: $('#s-draw'), l: $('#s-lose') }
const modeBtns = { '90s': $('#mode-90'), practice: $('#mode-practice') }
const expertBtn = $('#mode-expert')
const clockBox = $('#clock')
const ninetyBox = $('#ninety')
const ninetyBar = mountNinetyBar(ninetyBox)

const Sound = createSound(SOUND_KEY, TUNES)
// 명예의 전당은 90초 리그('90s' 판)만 쓴다. 연습은 글로벌 순위 제외
const hall = createHall('tictactoe')

const pref = { level: 'normal', first: 'me', ...store.read(PREF_KEY, {}) }
if (!LEVELS.includes(pref.level)) pref.level = 'normal'
if (pref.first !== 'cpu') pref.first = 'me'
let mode = store.read(MODE_KEY, '90s') === 'practice' ? 'practice' : '90s'
let expert = store.read(EXPERT_KEY, false) === true // 연습 전문가 여부
const is90 = () => mode === '90s'
// 지금 판의 성격: '90s' 연전 · 'normal' 연습 보통 · 'expert' 연습 전문가
const flavor = () => (is90() ? '90s' : expert ? 'expert' : 'normal')
const prefix = () => ({ '90s': 'ttt_90', normal: 'ttt', expert: 'ttt_expert' })[view.flavor] // 방문 통계 이름

// 연습 난이도별 전적·연승 (/js/record.js) - 보통·전문가 따로 (#record-here, #record-here-expert)
const records = {
  normal: createRecord(RECORD_KEY, LEVELS, LEVEL_LABEL),
  expert: createRecord(EXPERT_RECORD_KEY, LEVELS, LEVEL_LABEL, { anchor: 'record-here-expert', title: t('내 전적 · 전문가') }),
}
const normalHere = $('#record-here') // 연습 모드에 맞는 표만 보인다
const expertHere = $('#record-here-expert')
// 지금 그 난이도의 전문가 연승 수
const expertStreak = (level) => records.expert.streak(level)

// 판이 끝나면 내 기록을 이미지로 공유 (/js/share.js). 연습은 다음 판이 저절로 열려도 지난 판 기록을 다음 결과까지 남겨 둔다
const share = createShare({ wrap: $('#share-here'), game: t('봄날 틱택토'), path: '/games/tictactoe/' })
const shell = createShell({
  gameId: 'tictactoe',
  onAccessibilityChange: (state) => {
    // 90초 도중에 여유모드를 켜면 남은 판 전체를 35% 늘리고 순위에서는 뺀다 (다른 90초 게임과 같은 방식)
    if (!state.easyMode || !is90() || !view.started || view.finished || view.run?.extended) return
    view.ninety.durationMs = Math.round(view.ninety.durationMs * 1.35)
    view.run.easy = true
    view.run.extended = true
  },
})
const turnSecs = (streak) => moveSeconds(streak) * (shell.isEasy() ? 1.35 : 1)

const view = {
  game: null,
  shown: new Array(9).fill(EMPTY), // 칸마다 지금 그려 둔 표시 - 바뀐 칸만 다시 그린다
  thinking: false,
  timer: 0, // 컴퓨터 수나 다음 판 예약
  started: false, // 연습: 이번 판에 내가 한 수라도 뒀는지 · 90초: 연전이 시작됐는지
  session: { w: 0, d: 0, l: 0 }, // 이번에 연달아 한 판들 (저장하지 않는다)
  flavor: '90s', // 이 판을 연 성격 (판 도중에 모드를 바꾸면 새 판이 열린다)
  level: pref.level,
  run: null, // 90초 점수 상태 (logic.js createRun90 + easy·extended)
  ninety: createNinety(), // 90초 카운트다운
  waiting: false, // 90초 '빈칸을 눌러 시작'을 기다리는 중
  finished: false, // 90초가 끝났다
}

// 한 수 시계: 연습 전문가와 90초 연전에서 내 차례마다 가득 채워 다시 잰다. 컴퓨터 차례에는 서 있다.
// 페이지를 연 뒤 한 번도 누르지 않았으면 돌지 않는다 (열자마자 시간이 가지 않게). 탭을 가리면 멈춘다
const turn = { clock: null, limit: 0 }
let armed = false
let raf = 0 // 한 수 시계 프레임
let raf90 = 0 // 90초 카운트다운 프레임

/* ---------- 판·버튼 만들기 (한 번만) ---------- */

const cells = []
for (let i = 0; i < 9; i++) {
  const cell = document.createElement('button')
  cell.type = 'button'
  cell.className = 'ttt-cell'
  cell.addEventListener('click', () => humanMove(i))
  boardBox.appendChild(cell)
  cells.push(cell)
}

function optionButtons(box, items, onPick) {
  return items.map(([value, label]) => {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'opt ttt-opt'
    btn.textContent = label
    btn.addEventListener('click', () => onPick(value))
    box.appendChild(btn)
    return { value, btn }
  })
}

// 난이도나 먼저 두기를 바꾸면 연달아 한 판들도 새로 센다. 90초 도중에는 난이도를 바꾸지 않는다 (판이 끊긴다)
const sprintRunning = () => is90() && view.started && !view.finished
function resetSession() {
  view.session = { w: 0, d: 0, l: 0 }
}
const levelButtons = optionButtons(levelBox, LEVELS.map((lv) => [lv, LEVEL_LABEL[lv]]), (lv) => {
  if (sprintRunning()) return
  pref.level = lv
  store.write(PREF_KEY, pref)
  resetSession()
  newGame()
})
const sideButtons = optionButtons(sideBox, [['me', t('내가 먼저')], ['cpu', t('컴퓨터 먼저')]], (first) => {
  pref.first = first
  store.write(PREF_KEY, pref)
  resetSession()
  newGame()
})

function setMode(next) {
  if (next === mode) return
  mode = next
  store.write(MODE_KEY, mode)
  resetSession()
  newGame()
  hall.show('90s')
}
modeBtns['90s'].addEventListener('click', () => setMode('90s'))
modeBtns.practice.addEventListener('click', () => setMode('practice'))
expertBtn.addEventListener('click', () => {
  expert = !expert
  store.write(EXPERT_KEY, expert)
  resetSession()
  newGame()
})

/* ---------- 한 판 흐름 ---------- */

function newGame() {
  clearTimeout(view.timer)
  stopClock()
  cancelAnimationFrame(raf90)
  // 연습: 한 수라도 둔 판을 끝내지 않고 버리면 그 판 난이도의 연승을 끊는다 (난이도·모드를 바꿔 새 판이 열릴 때도)
  if (view.flavor !== '90s' && view.started && view.game && !view.game.over) records[view.flavor].quit(view.level)
  view.flavor = flavor()
  view.level = pref.level
  view.thinking = false
  view.started = false
  view.finished = false
  if (is90()) {
    // 연전 대기: 빈칸을 누르는 순간 시계가 돌고 그 자리에 첫 ○ 가 놓인다 (첫 판은 사람 선공)
    view.run = { ...createRun90(), easy: false, extended: false }
    view.ninety = createNinety()
    view.waiting = true
    view.game = createGame(HUMAN)
    share.hide()
    note(`${LEVEL_LABEL[pref.level]} · ${t('90초 연전 - 빈칸을 눌러 시작하세요')}`)
    render()
    ninetyBar.update(view.ninety, performance.now(), t('{n}점', { n: 0 }))
    return
  }
  view.waiting = false
  view.game = createGame(pref.first === 'me' ? HUMAN : CPU)
  note([
    `${view.flavor === 'expert' ? `${t('전문가')} ` : ''}${LEVEL_LABEL[pref.level]}`,
    view.flavor === 'expert' && t('한 수 {s}초', { s: turnSecs(expertStreak(pref.level)).toFixed(1) }),
    pref.first === 'me' ? t('먼저 두세요') : t('컴퓨터가 먼저 둡니다'),
  ].filter(Boolean).join(' · '))
  render()
  if (view.game.turn === CPU) cpuTurn()
  else startClock()
}

// 90초 연전 시작 (첫 수를 두는 순간)
function beginRun() {
  view.waiting = false
  view.started = true
  view.run.easy = shell.isEasy()
  view.run.extended = view.run.easy
  view.ninety = createNinety(view.run.easy ? Math.round(90_000 * 1.35) : 90_000)
  startNinety(view.ninety, performance.now())
  track(`${prefix()}_start`)
  Sound.play('go')
  cancelAnimationFrame(raf90)
  raf90 = requestAnimationFrame(tick90)
}

function tick90(now) {
  if (!is90() || view.finished) return
  ninetyBar.update(view.ninety, now, t('{n}점', { n: num(view.run.score) }))
  if (remainingMs(view.ninety, now) <= 0) return finishRun()
  raf90 = requestAnimationFrame(tick90)
}

// 90초가 끝났다. 끝난 판까지만 점수로 세고 90초 리그에 올린다 (여유모드는 글로벌 제외)
function finishRun() {
  if (view.finished || !view.run) return
  view.finished = true
  view.thinking = false
  clearTimeout(view.timer)
  stopClock()
  pauseNinety(view.ninety, performance.now())
  cancelAnimationFrame(raf90)
  const score = view.run.score
  track(`${prefix()}_end`)
  Sound.play('over')
  if (Sound.on) navigator.vibrate?.([60, 40, 60])
  if (score > 0) celebrate(confetti, { duration: 1200 })
  const best = store.read(BEST90_KEY, 0)
  const isBest = score > best
  if (isBest) store.write(BEST90_KEY, score)
  note(
    t('90초 끝! {n}점 · {w}승 {d}무 {l}패', { n: num(score), w: view.run.w, d: view.run.d, l: view.run.l }) +
      (isBest ? ` - ${t('최고 기록')}` : '') +
      ` · ${t('새 판을 누르면 다시 시작')}`,
  )
  const board = view.game.board.slice()
  const won = view.game.line ?? winLine(board)?.line ?? []
  share.show({
    mode: '90s',
    headline: t('{n}점', { n: num(score) }),
    detail: t('{w}승 {d}무 {l}패 · {level}', { w: view.run.w, d: view.run.d, l: view.run.l, level: LEVEL_LABEL[view.level] }),
    shot: () => boardShot(board, won),
  })
  if (score >= 1) {
    // 여유모드로 늘린 판은 내 기기 기록만 (다른 90초 게임과 같은 방식 - 켜진 채면 hall.offer 가 알아서 뺀다)
    if (view.run.easy && !shell.isEasy()) {
      shell.saveLocalRank('90s', { score, display: t('{n}점', { n: num(score) }), label: t('여유모드') })
    } else hall.offer('90s', score)
  }
  render()
  ninetyBar.update(view.ninety, performance.now(), t('{n}점', { n: num(score) }))
}

function humanMove(i) {
  const game = view.game
  if (!game || game.over || view.thinking || game.turn !== HUMAN) return
  if (is90()) {
    if (view.finished) return
    if (view.waiting) beginRun()
    else if (remainingMs(view.ninety, performance.now()) <= 0) return finishRun()
  }
  if (!play(game, i)) return
  stopClock()
  if (!is90() && !view.started) {
    view.started = true
    track(`${prefix()}_start`)
  }
  Sound.play('o')
  render()
  if (game.over) {
    if (!is90() && game.result === HUMAN) popBadge(boardBox.parentElement, `🎉 ${t('승리')}`, { tone: 'gold' })
    else if (!is90() && game.result === CPU) shakeEl(boardBox)
    finishBoard()
  } else cpuTurn()
}

function cpuTurn() {
  const game = view.game
  view.thinking = true
  render()
  view.timer = setTimeout(() => {
    if (view.game !== game) return
    view.thinking = false
    if (is90() && view.finished) return render()
    play(game, chooseMove(game.board, CPU, view.level))
    Sound.play('x')
    render()
    if (game.over) {
      if (!is90() && game.result === CPU) shakeEl(boardBox)
      finishBoard()
    } else {
      if (!is90()) note('')
      startClock()
    }
  }, is90() ? SPRINT.cpuMs : CPU_WAIT_MS)
}

// 90초: 판 간격 0.6초 뒤 다음 판 (선공 교대). 시간이 다 됐으면 연전을 끝낸다
function nextSprintGame() {
  if (view.finished) return
  if (remainingMs(view.ninety, performance.now()) <= 0) return finishRun()
  view.game = createGame(view.run.first)
  view.thinking = false
  render()
  if (view.game.turn === CPU) cpuTurn()
  else startClock()
}

/* ---------- 한 수 시계 (연습 전문가 · 90초 연전) ---------- */

// 지금 판에서 한 수에 주는 시간(ms). 시계가 없는 판이면 0
function moveLimitMs() {
  if (view.flavor === 'expert') return turnSecs(expertStreak(view.level)) * 1000
  if (view.flavor === '90s') return SPRINT.moveMs * (view.run?.easy || shell.isEasy() ? 1.35 : 1)
  return 0
}

function startClock() {
  if (!moveLimitMs() || view.game.over) return showClock()
  turn.limit = moveLimitMs()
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

// 한 수 시간이 다 됐다 - 이 판은 진다
function timeUp() {
  const game = view.game
  stopClock()
  if (!timeOut(game, HUMAN)) return
  if (!is90() && !view.started) {
    view.started = true // 내 차례를 놓친 것도 한 판으로 센다
    track(`${prefix()}_start`)
  }
  finishBoard()
}

// 남은 시간. 시계가 서 있으면 다음 내 차례에 받을 시간을 보여 준다
// 매 프레임 불리므로 글자·빨강이 그대로면 DOM 을 건드리지 않는다
let shownClock = ''
function showClock(left) {
  const hide = !moveLimitMs()
  if (clockBox.hidden !== hide) clockBox.hidden = hide
  if (hide) return
  const running = turn.clock && isRunning(turn.clock)
  const ms = left ?? (turn.clock ? turn.limit - timerMs(turn.clock, performance.now()) : moveLimitMs())
  const text = t('⏱ {s}초', { s: (Math.max(0, ms) / 1000).toFixed(1) })
  const low = !!running && ms < (view.flavor === '90s' ? 2000 : 3000)
  if (text + low === shownClock) return
  shownClock = text + low
  clockBox.textContent = text
  clockBox.classList.toggle('low', low)
}

// 처음 누른 때부터 시계를 돌린다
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

function finishBoard() {
  const game = view.game
  const result = game.result === 0 ? 'd' : game.result === HUMAN ? 'w' : 'l'
  view.session[result]++
  if (is90()) {
    const points = applyResult90(view.run, result, view.level)
    if (result === 'w') {
      Sound.play('win')
      note(view.run.streak >= 2
        ? t('이겼어요! +{n}점 · {k}연승', { n: points, k: view.run.streak })
        : t('이겼어요! +{n}점', { n: points }))
    } else if (result === 'l') {
      Sound.play('lose')
      note(game.timeUp ? t('시간 초과로 졌어요 {n}점', { n: points }) : t('졌어요 {n}점', { n: points }))
    } else {
      Sound.play('draw')
      note(t('비겼어요 +{n}점', { n: points }))
    }
    render()
    ninetyBar.update(view.ninety, performance.now(), t('{n}점', { n: num(view.run.score) }))
    if (remainingMs(view.ninety, performance.now()) <= 0) return finishRun()
    view.timer = setTimeout(nextSprintGame, SPRINT.gapMs)
    return
  }
  if (view.started) {
    records[view.flavor].add(view.level, result)
    track(`${prefix()}_end`)
  }
  showShare(result)
  // 전문가는 다음 판을 저절로 열지 않는다 (자리를 비우면 시간 초과 패가 쌓이지 않게) - '새 판'을 누르면 다음 판
  const after = view.flavor === 'expert' ? t('새 판을 누르면 다음 판') : t('곧 다음 판')
  if (game.timeUp) {
    note(t('시간이 다 됐어요. 졌어요 - {after}', { after }))
    Sound.play('lose')
  } else if (result === 'w') {
    note(t('이겼어요! {after}', { after }))
    Sound.play('win')
    celebrate(confetti, { duration: CELEBRATE_MS })
  } else if (result === 'l') {
    note(t('졌어요. {after}', { after }))
    Sound.play('lose')
  } else {
    note(view.level === 'hard' ? t('비겼어요 - 고급과 비기면 잘한 거예요. {after}', { after }) : t('비겼어요. {after}', { after }))
    Sound.play('draw')
  }
  render()
  if (view.flavor === 'normal') view.timer = setTimeout(newGame, result === 'w' ? NEXT_AFTER_MS.win : NEXT_AFTER_MS.other)
}

/* ---------- 기록 공유 (연습) ---------- */

const RESULT_NAME = { w: t('승리'), d: t('무승부'), l: t('패배') }

function showShare(result) {
  const game = view.game
  const level = view.level
  const line = records[view.flavor].summary(level) // "12전 9승 2무 1패 · 3연승 중"
  const limit = view.flavor === 'expert' && t('한 수 {s}초', { s: (turn.limit / 1000 || turnSecs(0)).toFixed(1) })
  const detail = [game.timeUp && t('시간 초과'), limit, line].filter(Boolean).join(' · ')
  const board = game.board.slice()
  const won = game.line ?? winLine(board)?.line ?? []
  share.show({ mode: view.flavor, headline: t('{level} {result}', { level: LEVEL_LABEL[level], result: RESULT_NAME[result] }), detail, shot: () => boardShot(board, won) })
}

// 공유 카드에 넣을 끝난 판 (크림 바탕, 짙은 초록 ○ · 테라코타 ✕)
function boardShot(board, line) {
  const S = 120 // 칸 한 변
  const G = 10 // 칸 사이
  const size = S * 3 + G * 4
  const cv = document.createElement('canvas')
  cv.width = cv.height = size
  const ctx = cv.getContext('2d')
  ctx.fillStyle = '#E2D3B4'
  ctx.fillRect(0, 0, size, size)
  const win = new Set(line)
  for (let i = 0; i < 9; i++) {
    const x = G + (i % 3) * (S + G)
    const y = G + Math.floor(i / 3) * (S + G)
    ctx.fillStyle = win.has(i) ? '#F3E7CB' : '#FFFDF4'
    ctx.fillRect(x, y, S, S)
    const v = board[i]
    if (!v) continue
    ctx.globalAlpha = win.size && !win.has(i) ? 0.4 : 1
    ctx.lineWidth = 14
    ctx.lineCap = 'round'
    ctx.beginPath()
    if (v === O) {
      ctx.strokeStyle = '#2F4A3C'
      ctx.arc(x + S / 2, y + S / 2, S * 0.3, 0, Math.PI * 2)
    } else {
      ctx.strokeStyle = '#C46A4A'
      const a = S * 0.26
      ctx.moveTo(x + S / 2 - a, y + S / 2 - a)
      ctx.lineTo(x + S / 2 + a, y + S / 2 + a)
      ctx.moveTo(x + S / 2 + a, y + S / 2 - a)
      ctx.lineTo(x + S / 2 - a, y + S / 2 + a)
    }
    ctx.stroke()
    ctx.globalAlpha = 1
  }
  return cv
}

/* ---------- 그리기 ---------- */

function render() {
  const game = view.game
  if (!game) return
  const myTurn = !game.over && !view.thinking && game.turn === HUMAN && !(is90() && view.finished)
  const win = new Set(game.line ?? [])

  for (let i = 0; i < 9; i++) {
    const v = game.board[i]
    const cell = cells[i]
    if (view.shown[i] !== v) {
      cell.innerHTML = v ? SVG[v] : ''
      cell.firstElementChild?.classList.add('draw')
      view.shown[i] = v
    }
    cell.disabled = !myTurn || v !== EMPTY
    cell.classList.toggle('win', win.has(i))
    cell.setAttribute('aria-label', t('{row}행 {col}열 {what}', { row: Math.floor(i / 3) + 1, col: (i % 3) + 1, what: v ? MARK_NAME[v] : t('빈칸') }))
  }
  boardBox.classList.toggle('over', game.over && win.size > 0)
  boardBox.classList.toggle('win-o', game.over && game.result === HUMAN && win.size > 0)
  boardBox.classList.toggle('win-x', game.over && game.result === CPU && win.size > 0)

  for (const key of ['w', 'd', 'l']) sessionBox[key].textContent = String(view.session[key])
  for (const { value, btn } of levelButtons) {
    btn.classList.toggle('on', value === pref.level)
    btn.disabled = sprintRunning()
  }
  for (const { value, btn } of sideButtons) btn.classList.toggle('on', value === pref.first)
  sideBox.hidden = is90() // 90초는 선공 교대라 고를 게 없다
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

newBtn.addEventListener('click', () => {
  resetSession()
  newGame()
})
bindSoundButton(soundBtn, Sound)

// 숫자 자판 배치 그대로: 7 8 9 이 윗줄
const KEY_CELL = { 7: 0, 8: 1, 9: 2, 4: 3, 5: 4, 6: 5, 1: 6, 2: 7, 3: 8 }
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return
  const digit = e.code.match(/^(?:Digit|Numpad)([1-9])$/)
  if (digit) {
    e.preventDefault()
    humanMove(KEY_CELL[digit[1]])
    return
  }
  if (e.code === 'KeyN') {
    resetSession()
    newGame()
  }
  if (e.code === 'KeyM') soundBtn.click()
})

/* ---------- 시작 ---------- */

newGame()
hall.show('90s')
// 광고는 처음부터 게임과 놀이 방법 사이에 둔다 (/js/ad.js)
mountAd()
