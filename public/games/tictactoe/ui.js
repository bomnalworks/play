// 봄날 틱택토 - 화면·입력 (규칙과 컴퓨터 상대는 logic.js)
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
import { EMPTY, O, X, LEVELS, LEVEL_NAME, createGame, play, chooseMove, moveSeconds, timeOut, winLine } from './logic.js'

const PREF_KEY = 'bomnal-ttt-pref-v1'
const RECORD_KEY = 'bomnal-ttt-record-v1' // 보통 모드 전적 (예전부터 쓰던 이름 그대로)
const EXPERT_RECORD_KEY = 'bomnal-ttt-expert-record-v1'
const MODE_KEY = 'bomnal-ttt-mode-v1'
const LOW_MS = 3000 // 남은 시간이 이보다 적으면 시계가 빨개진다
const SOUND_KEY = 'bomnal-ttt-sound-v1'
const CPU_WAIT_MS = 420 // 컴퓨터가 바로 두면 내 수가 그려지는 걸 볼 틈이 없다
const NEXT_AFTER_MS = { win: 3000, other: 1800 } // 판이 끝나고 새 판이 저절로 시작될 때까지
const CELEBRATE_MS = 2200

const HUMAN = O
const CPU = X

const TUNES = {
  o: [[660, 0.05, 0]],
  x: [[440, 0.05, 0]],
  win: FANFARE,
  lose: [[392, 0.15, 0], [330, 0.15, 170], [262, 0.3, 340]],
  draw: [[523, 0.1, 0], [523, 0.16, 140]],
}

const SVG = {
  [O]: '<svg viewBox="0 0 100 100" class="o" aria-hidden="true"><circle cx="50" cy="50" r="36"/></svg>',
  [X]: '<svg viewBox="0 0 100 100" class="x" aria-hidden="true"><path d="M20 20 80 80"/><path d="M80 20 20 80"/></svg>',
}
const MARK_NAME = { [O]: '○', [X]: '✕' }

const t = makeT(dicts)
// 난이도 이름 (logic.js LEVEL_NAME 을 이 페이지 언어로)
const LEVEL_LABEL = Object.fromEntries(LEVELS.map((lv) => [lv, t(LEVEL_NAME[lv])]))
const expertTag = (m) => (m === 'expert' ? `${t('전문가')} ` : '')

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
const modeBtns = { normal: $('#mode-normal'), expert: $('#mode-expert') }
const clockBox = $('#clock')

const Sound = createSound(SOUND_KEY, TUNES)

const pref = { level: 'normal', first: 'me', ...store.read(PREF_KEY, {}) }
if (!LEVELS.includes(pref.level)) pref.level = 'normal'
if (pref.first !== 'cpu') pref.first = 'me'
let mode = store.read(MODE_KEY, 'normal') === 'expert' ? 'expert' : 'normal'
const prefix = () => (view.mode === 'expert' ? 'ttt_expert' : 'ttt') // 방문 통계 이름 (ttt_start / ttt_expert_start …)

// 난이도별 전적·연승 (/js/record.js) - 보통·전문가 따로 (#record-here, #record-here-expert)
const records = {
  normal: createRecord(RECORD_KEY, LEVELS, LEVEL_LABEL),
  expert: createRecord(EXPERT_RECORD_KEY, LEVELS, LEVEL_LABEL, { anchor: 'record-here-expert', title: t('내 전적 · 전문가') }),
}
const normalHere = $('#record-here') // 모드에 맞는 표만 보인다
const expertHere = $('#record-here-expert')
// 지금 그 난이도의 전문가 연승 수
const expertStreak = (level) => records.expert.streak(level)

// 판이 끝나면 내 기록을 이미지로 공유 (/js/share.js). 다음 판이 저절로 열려도 지난 판 기록을 다음 결과까지 남겨 둔다
const share = createShare({ wrap: $('#share-here'), game: t('봄날 틱택토'), path: '/games/tictactoe/' })
const shell = createShell({ gameId: 'tictactoe' })
const turnSecs = (streak) => moveSeconds(streak) * (shell.isEasy() ? 1.35 : 1)

const view = {
  game: null,
  shown: new Array(9).fill(EMPTY), // 칸마다 지금 그려 둔 표시 - 바뀐 칸만 다시 그린다
  thinking: false,
  timer: 0, // 컴퓨터 수나 다음 판 예약
  started: false, // 이번 판에 내가 한 수라도 뒀는지
  session: { w: 0, d: 0, l: 0 }, // 이 페이지를 연 뒤 연달아 한 판들 (저장하지 않는다)
  mode, // 이 판을 연 모드 (판 도중에 모드를 바꾸면 새 판이 열린다)
}

// 전문가 모드 시계: 내 차례마다 가득 채워 다시 잰다. 컴퓨터 차례에는 서 있다.
// 페이지를 연 뒤 한 번도 누르지 않았으면 돌지 않는다 (열자마자 시간이 가지 않게). 탭을 가리면 멈춘다
const turn = { clock: null, limit: 0 }
let armed = false
let raf = 0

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

// 난이도나 먼저 두기를 바꾸면 연달아 한 판들도 새로 센다
function resetSession() {
  view.session = { w: 0, d: 0, l: 0 }
}
const levelButtons = optionButtons(levelBox, LEVELS.map((lv) => [lv, LEVEL_LABEL[lv]]), (lv) => {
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
}
modeBtns.normal.addEventListener('click', () => setMode('normal'))
modeBtns.expert.addEventListener('click', () => setMode('expert'))

/* ---------- 한 판 흐름 ---------- */

function newGame() {
  clearTimeout(view.timer)
  stopClock()
  // 한 수라도 둔 판을 끝내지 않고 버리면 그 판 난이도의 연승을 끊는다 (난이도·모드를 바꿔 새 판이 열릴 때도)
  if (view.started && view.game && !view.game.over) records[view.mode].quit(view.level)
  view.mode = mode
  view.level = pref.level
  view.game = createGame(pref.first === 'me' ? HUMAN : CPU)
  view.thinking = false
  view.started = false
  note([
    `${expertTag(mode)}${LEVEL_LABEL[pref.level]}`,
    mode === 'expert' && t('한 수 {s}초', { s: turnSecs(expertStreak(pref.level)).toFixed(1) }),
    pref.first === 'me' ? t('먼저 두세요') : t('컴퓨터가 먼저 둡니다'),
  ].filter(Boolean).join(' · '))
  render()
  if (view.game.turn === CPU) cpuTurn()
  else startClock()
}

function humanMove(i) {
  const game = view.game
  if (!game || game.over || view.thinking || game.turn !== HUMAN) return
  if (!play(game, i)) return
  stopClock()
  if (!view.started) {
    view.started = true
    track(`${prefix()}_start`)
  }
  Sound.play('o')
  render()
  if (game.over) {
    if (game.winner === HUMAN) popBadge(boardBox.parentElement, `🎉 ${t('승리')}`, { tone: 'gold' })
    else if (game.winner === CPU) shakeEl(boardBox)
    finish()
  }
  else cpuTurn()
}

function cpuTurn() {
  const game = view.game
  view.thinking = true
  render()
  view.timer = setTimeout(() => {
    if (view.game !== game) return
    play(game, chooseMove(game.board, CPU, pref.level))
    view.thinking = false
    Sound.play('x')
    render()
    if (game.over) {
      if (game.winner === CPU) shakeEl(boardBox)
      finish()
    }
    else {
      note('')
      startClock()
    }
  }, CPU_WAIT_MS)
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

// 시간이 다 됐다 - 이 판은 진다
function timeUp() {
  const game = view.game
  stopClock()
  if (!timeOut(game, HUMAN)) return
  if (!view.started) {
    view.started = true // 내 차례를 놓친 것도 한 판으로 센다
    track(`${prefix()}_start`)
  }
  finish()
}

// 남은 시간. 시계가 서 있으면 다음 내 차례에 받을 시간을 보여 준다
// 매 프레임 불리므로 글자·빨강이 그대로면 DOM 을 건드리지 않는다
let shownClock = ''
function showClock(left) {
  const hide = mode !== 'expert'
  if (clockBox.hidden !== hide) clockBox.hidden = hide
  if (hide) return
  const running = turn.clock && isRunning(turn.clock)
  const ms = left ?? (turn.clock ? turn.limit - timerMs(turn.clock, performance.now()) : turnSecs(expertStreak(pref.level)) * 1000)
  const text = t('⏱ {s}초', { s: (Math.max(0, ms) / 1000).toFixed(1) })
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
  const result = game.result === 0 ? 'd' : game.result === HUMAN ? 'w' : 'l'
  view.session[result]++
  if (view.started) {
    records[view.mode].add(view.level, result)
    track(`${prefix()}_end`)
  }
  showShare(result)
  // 전문가는 다음 판을 저절로 열지 않는다 (자리를 비우면 시간 초과 패가 쌓이지 않게) - '새 판'을 누르면 다음 판
  const after = view.mode === 'expert' ? t('새 판을 누르면 다음 판') : t('곧 다음 판')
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
  if (view.mode === 'normal') view.timer = setTimeout(newGame, result === 'w' ? NEXT_AFTER_MS.win : NEXT_AFTER_MS.other)
}

/* ---------- 기록 공유 ---------- */

const RESULT_NAME = { w: t('승리'), d: t('무승부'), l: t('패배') }

function showShare(result) {
  const game = view.game
  const level = view.level
  const line = records[view.mode].summary(level) // "12전 9승 2무 1패 · 3연승 중"
  const limit = view.mode === 'expert' && t('한 수 {s}초', { s: (turn.limit / 1000 || turnSecs(0)).toFixed(1) })
  const detail = [game.timeUp && t('시간 초과'), limit, line].filter(Boolean).join(' · ')
  const board = game.board.slice()
  const won = game.line ?? winLine(board)?.line ?? []
  share.show({ mode: view.mode, headline: t('{level} {result}', { level: LEVEL_LABEL[level], result: RESULT_NAME[result] }), detail, shot: () => boardShot(board, won) })
}

// 공유 카드에 넣을 끝난 판 (밝은 색, 판만)
function boardShot(board, line) {
  const S = 120 // 칸 한 변
  const G = 10 // 칸 사이
  const size = S * 3 + G * 4
  const cv = document.createElement('canvas')
  cv.width = cv.height = size
  const ctx = cv.getContext('2d')
  ctx.fillStyle = '#e4dacb'
  ctx.fillRect(0, 0, size, size)
  const win = new Set(line)
  for (let i = 0; i < 9; i++) {
    const x = G + (i % 3) * (S + G)
    const y = G + Math.floor(i / 3) * (S + G)
    ctx.fillStyle = win.has(i) ? '#e3e6d9' : '#fffdf8'
    ctx.fillRect(x, y, S, S)
    const v = board[i]
    if (!v) continue
    ctx.globalAlpha = win.size && !win.has(i) ? 0.4 : 1
    ctx.lineWidth = 14
    ctx.lineCap = 'round'
    ctx.beginPath()
    if (v === O) {
      ctx.strokeStyle = '#5e6d52'
      ctx.arc(x + S / 2, y + S / 2, S * 0.3, 0, Math.PI * 2)
    } else {
      ctx.strokeStyle = '#4a6b8a'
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
  const myTurn = !game.over && !view.thinking && game.turn === HUMAN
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

  for (const key of ['w', 'd', 'l']) sessionBox[key].textContent = String(view.session[key])
  for (const { value, btn } of levelButtons) btn.classList.toggle('on', value === pref.level)
  for (const { value, btn } of sideButtons) btn.classList.toggle('on', value === pref.first)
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
  if (e.code === 'KeyN') newGame()
  if (e.code === 'KeyM') soundBtn.click()
})

/* ---------- 시작 ---------- */

newGame()
// 광고는 처음부터 게임과 놀이 방법 사이에 둔다 (/js/ad.js)
mountAd()
