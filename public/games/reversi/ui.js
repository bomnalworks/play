// 봄날 리버시 - 화면·입력 (규칙과 컴퓨터 상대는 logic.js)
//
// 전적과 설정은 이 브라우저(localStorage)에만 남고, 서버로 아무것도 보내지 않습니다.
// 전문가 모드는 내 차례마다 한 수 제한 시간이 돈다 (연승할수록 짧아진다, logic.js moveSeconds).
import { track, store } from '../../js/browser.js'
import { createSound, bindSoundButton, FANFARE } from '../../js/sound.js'
import { celebrate } from '../../js/celebrate.js'
import { mountAd } from '../../js/ad.js'
import { createRecord } from '../../js/record.js'
import { createShare } from '../../js/share.js'
import { createShell } from '../../js/shell.js'
import { popBadge, shakeEl } from '../../js/fx.js'
import { makeT } from '../../js/lang.js'
import * as dicts from './strings.js'
import { createTimer, startTimer, pauseTimer, timerMs, isRunning } from '../../js/timer.js'
import {
  BLACK, WHITE, other, LEVELS, LEVEL_NAME,
  createGame, play, legalMoves, score, undoTo, canUndoTo, winner, chooseMove, moveSeconds, timeOut,
} from './logic.js'

const PREF_KEY = 'bomnal-reversi-pref-v1'
const RECORD_KEY = 'bomnal-reversi-record-v1' // 보통 모드 전적 (예전부터 쓰던 이름 그대로)
const EXPERT_RECORD_KEY = 'bomnal-reversi-expert-record-v1'
const MODE_KEY = 'bomnal-reversi-mode-v1'
const LOW_MS = 3000 // 남은 시간이 이보다 적으면 시계가 빨개진다
const SOUND_KEY = 'bomnal-reversi-sound-v1'
// 컴퓨터가 바로 두면 무엇이 뒤집혔는지 볼 틈이 없다. 고급은 생각하는 데 이미 시간이 걸려 짧게 둔다.
const WAIT_MS = { easy: 500, normal: 500, hard: 150 }
const CELEBRATE_MS = 2600

const TUNES = {
  place: [[660, 0.05, 0]],
  cpu: [[440, 0.05, 0]],
  pass: [[330, 0.08, 0], [262, 0.1, 100]],
  win: FANFARE,
  lose: [[392, 0.15, 0], [330, 0.15, 170], [262, 0.32, 340]],
}

const t = makeT(dicts)
const COLOR_NAME = { [BLACK]: t('흑'), [WHITE]: t('백') }
// 난이도 이름 (logic.js LEVEL_NAME 을 이 페이지 언어로)
const LEVEL_LABEL = Object.fromEntries(LEVELS.map((lv) => [lv, t(LEVEL_NAME[lv])]))
const expertTag = (m) => (m === 'expert' ? `${t('전문가')} ` : '')

const $ = (sel) => document.querySelector(sel)
const boardBox = $('#board')
const levelBox = $('#levels')
const sideBox = $('#sides')
const countBlack = $('#count-black')
const countWhite = $('#count-white')
const turnBox = $('#turn')
const noteBox = $('#note')
const recordBox = $('#record')
const newBtn = $('#new')
const undoBtn = $('#undo')
const hintBtn = $('#hints')
const soundBtn = $('#sound')
const confetti = $('#confetti')
const modeBtns = { normal: $('#mode-normal'), expert: $('#mode-expert') }
const clockBox = $('#clock')

const Sound = createSound(SOUND_KEY, TUNES)

const pref = { level: 'normal', side: BLACK, hints: true, ...store.read(PREF_KEY, {}) }
if (!LEVELS.includes(pref.level)) pref.level = 'normal'
if (pref.side !== WHITE) pref.side = BLACK
let mode = store.read(MODE_KEY, 'normal') === 'expert' ? 'expert' : 'normal'
const prefix = () => (view.mode === 'expert' ? 'reversi_expert' : 'reversi') // 방문 통계 이름 (reversi_start / reversi_expert_start …)

// 난이도별 전적·연승 (/js/record.js) - 보통·전문가 따로 (#record-here, #record-here-expert)
const records = {
  normal: createRecord(RECORD_KEY, LEVELS, LEVEL_LABEL),
  expert: createRecord(EXPERT_RECORD_KEY, LEVELS, LEVEL_LABEL, { anchor: 'record-here-expert', title: t('내 전적 · 전문가') }),
}
const normalHere = $('#record-here') // 모드에 맞는 표만 보인다
const expertHere = $('#record-here-expert')
// 지금 그 난이도의 전문가 연승 수
const expertStreak = (level) => records.expert.streak(level)

// 판이 끝나면 내 기록을 이미지로 공유 (/js/share.js) - 판 위에 단추가 뜬다
const share = createShare({ wrap: boardBox.parentElement, game: t('봄날 리버시'), path: '/games/reversi/' })
const shell = createShell({ gameId: 'reversi' })
const turnSecs = (streak) => moveSeconds(streak) * (shell.isEasy() ? 1.35 : 1)

const view = {
  game: null,
  thinking: false,
  cpuTimer: 0,
  started: false, // 이번 판에 내가 한 수라도 뒀는지 - 안 뒀으면 전적에 넣지 않는다
  mode, // 이 판을 연 모드 (판 도중에 모드를 바꾸면 새 판이 열린다)
}

// 전문가 모드 시계: 내 차례마다 가득 채워 다시 잰다. 컴퓨터 차례·넘기는 차례에는 서 있다.
// 페이지를 연 뒤 한 번도 누르지 않았으면 돌지 않는다 (열자마자 시간이 가지 않게). 탭을 가리면 멈춘다
const turn = { clock: null, limit: 0 }
let armed = false
let raf = 0

const cpu = () => other(pref.side)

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

const levelButtons = optionButtons(levelBox, LEVELS.map((lv) => [lv, LEVEL_LABEL[lv]]), (lv) => {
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
}
modeBtns.normal.addEventListener('click', () => setMode('normal'))
modeBtns.expert.addEventListener('click', () => setMode('expert'))

/* ---------- 한 판 흐름 ---------- */

function newGame() {
  clearTimeout(view.cpuTimer)
  stopClock()
  share.hide()
  // 한 수라도 둔 판을 끝내지 않고 버리면 그 판 난이도의 연승을 끊는다 (난이도·모드를 바꿔 새 판이 열릴 때도)
  if (view.started && view.game && !view.game.over) records[view.mode].quit(view.level)
  view.mode = mode
  view.level = pref.level
  view.game = createGame()
  view.thinking = false
  view.started = false
  const level = LEVEL_LABEL[pref.level]
  const color = COLOR_NAME[pref.side]
  note([
    mode === 'expert' ? t('전문가 {level} 컴퓨터와 한 판', { level }) : t('{level} 컴퓨터와 한 판', { level }),
    mode === 'expert' && t('한 수 {s}초', { s: turnSecs(expertStreak(pref.level)).toFixed(1) }),
    pref.side === BLACK ? t('나는 {color} - 먼저 두세요', { color }) : t('나는 {color}', { color }),
  ].filter(Boolean).join(' · '))
  render()
  if (view.game.turn === cpu()) cpuTurn()
  else startClock()
}

function humanMove(i) {
  const game = view.game
  if (!game || game.over || view.thinking || game.turn !== pref.side) return
  const before = score(game.board)
  if (!play(game, i)) return
  stopClock()
  if (!view.started) {
    view.started = true
    track(`${prefix()}_start`)
  }
  const after = score(game.board)
  const flipped = (pref.side === BLACK ? after.black - before.black : after.white - before.white) - 1
  if (flipped >= 3) {
    popBadge(boardBox.parentElement, t('💥 +{n} 뒤집기!', { n: flipped }), { tone: flipped >= 5 ? 'coral' : 'gold' })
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
  if (game.turn === pref.side) {
    if (game.passed === cpu()) {
      Sound.play('pass')
      note(t('컴퓨터가 둘 곳이 없어요. 한 번 더 두세요.'))
    } else {
      note('')
    }
    render()
    startClock()
  } else {
    if (game.passed === pref.side) {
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
    play(game, chooseMove(game.board, game.turn, pref.level))
    view.thinking = false
    Sound.play('cpu')
    render(true)
    next()
  }, WAIT_MS[pref.level])
}

/* ---------- 전문가 시계 ---------- */

function startClock() {
  if (view.mode !== 'expert' || view.game.over) return showClock()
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

// 시간이 다 됐다 - 돌 수와 상관없이 이 판은 진다
function timeUp() {
  stopClock()
  if (!timeOut(view.game, pref.side)) return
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
  const hide = mode !== 'expert'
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

// 처음 누른 때부터 시계를 돌린다
function arm() {
  if (armed) return
  armed = true
  if (turn.clock && !document.hidden) startTimer(turn.clock, performance.now())
}
document.addEventListener('pointerdown', arm, true)
document.addEventListener('keydown', arm, true)
document.addEventListener('visibilitychange', () => {
  if (!turn.clock) return
  if (document.hidden) pauseTimer(turn.clock, performance.now())
  else if (armed) startTimer(turn.clock, performance.now())
})

function finish() {
  const game = view.game
  view.thinking = false
  stopClock()
  const { black, white } = score(game.board)
  const mine = pref.side === BLACK ? black : white
  const theirs = pref.side === BLACK ? white : black
  const w = winner(game)
  const result = w === 0 ? 'd' : w === pref.side ? 'w' : 'l'

  if (view.started) {
    records[view.mode].add(view.level, result)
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
  }
  render()
}

/* ---------- 기록 공유 ---------- */

const RESULT_NAME = { w: t('승리'), d: t('무승부'), l: t('패배') }

function showShare(result, mine, theirs) {
  const game = view.game
  const level = view.level
  const line = records[view.mode].summary(level) // "12전 9승 2무 1패 · 3연승 중"
  const limit = view.mode === 'expert' && t('한 수 {s}초', { s: (turn.limit / 1000 || turnSecs(0)).toFixed(1) })
  const detail = [game.loser && t('시간 초과'), limit, line].filter(Boolean).join(' · ')
  const board = game.board.slice()
  share.show({ mode: view.mode, headline: t('{level} {result} {mine} : {theirs}', { level: LEVEL_LABEL[level], result: RESULT_NAME[result], mine, theirs }), detail, shot: () => boardShot(board) })
}

// 공유 카드에 넣을 끝난 판 (판만, 화면의 판 색 그대로)
function boardShot(board) {
  const S = 60 // 칸 한 변
  const B = 8 // 테두리
  const size = S * 8 + B * 2
  const cv = document.createElement('canvas')
  cv.width = cv.height = size
  const ctx = cv.getContext('2d')
  ctx.fillStyle = '#2f5225'
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 64; i++) {
    const x = B + (i & 7) * S
    const y = B + (i >> 3) * S
    ctx.fillStyle = '#4d7a3c'
    ctx.fillRect(x + 0.5, y + 0.5, S - 1, S - 1)
    const v = board[i]
    if (!v) continue
    const g = ctx.createRadialGradient(x + S * 0.38, y + S * 0.34, S * 0.04, x + S / 2, y + S / 2, S * 0.42)
    if (v === BLACK) {
      g.addColorStop(0, '#4a4440')
      g.addColorStop(0.6, '#1f1c1a')
    } else {
      g.addColorStop(0, '#ffffff')
      g.addColorStop(0.55, '#f7f3ec')
      g.addColorStop(1, '#ddd5c8')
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
  // 끝난 판은 무르지 않는다 - 전적에 이미 들어갔다. 전문가는 무르지 않는다 (무르면 시계가 다시 차서 생각할 시간을 번다)
  if (!game || game.over || view.mode === 'expert' || !canUndoTo(game, pref.side)) return
  clearTimeout(view.cpuTimer)
  undoTo(game, pref.side)
  view.thinking = false
  note(t('한 수 물렀어요.'))
  render()
}

/* ---------- 그리기 ---------- */

function render(moved = false) {
  const game = view.game
  if (!game) return
  const myTurn = !game.over && !view.thinking && game.turn === pref.side
  const open = new Set(myTurn ? legalMoves(game.board, pref.side) : [])
  const flipped = new Set(moved ? game.flipped : [])
  const animate = []

  for (let i = 0; i < 64; i++) {
    const v = game.board[i]
    const disc = discs[i]
    const anim = moved && (i === game.last || flipped.has(i))
    // 수를 둔 직후가 아닌 다시 그리기(차례 표시 등)에서는 돌고 있는 움직임(flip·drop)을 건드리지 않는다
    if (anim || shown[i] !== v) {
      disc.className = v ? `rv-disc ${v === BLACK ? 'black' : 'white'}` : '' // 지난 움직임도 같이 벗겨진다
      shown[i] = v
    }
    disc.hidden = !v
    if (anim) animate.push(i)

    const cell = cells[i]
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
  const who = (side) => (pref.side === side ? t('나') : t('컴퓨터'))
  countBlack.setAttribute('aria-label', t('{color}({who}) {n}개', { color: COLOR_NAME[BLACK], who: who(BLACK), n: black }))
  countWhite.setAttribute('aria-label', t('{color}({who}) {n}개', { color: COLOR_NAME[WHITE], who: who(WHITE), n: white }))
  turnBox.textContent = game.over ? t('판 끝') : view.thinking ? t('컴퓨터가 생각 중…') : myTurn ? t('내 차례') : ''

  for (const { value, btn } of levelButtons) btn.classList.toggle('on', value === pref.level)
  for (const { value, btn } of sideButtons) btn.classList.toggle('on', value === pref.side)
  undoBtn.disabled = game.over || view.mode === 'expert' || !canUndoTo(game, pref.side)
  hintBtn.classList.toggle('on', pref.hints)
  hintBtn.setAttribute('aria-pressed', String(pref.hints))

  for (const [m, btn] of Object.entries(modeBtns)) btn.setAttribute('aria-pressed', String(m === mode))
  normalHere.hidden = mode !== 'normal'
  expertHere.hidden = mode !== 'expert'

  recordBox.textContent = `${expertTag(mode)}${records[mode].show(pref.level)}`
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
// 광고는 처음부터 게임과 놀이 방법 사이에 둔다 (/js/ad.js)
mountAd()
