// 봄날 스도쿠 - 화면·입력 (규칙과 문제 만들기는 logic.js)
//
// 기록과 설정은 이 브라우저(localStorage)에만 남는다.
// (명예의 전당에 이니셜을 남길 때만 이니셜·기록·날짜를 순위표 서버에 보낸다 - /js/scores.js. 보통 모드만)
// 전문가 모드: 레벨마다 제한 시간(logic.js expertLimitMs). '눌러서 시작'부터 재고, 시간이 다 되면 같은 레벨 새 문제.
import { track, store } from '../../js/browser.js'
import { createSound, bindSoundButton, FANFARE, GO, TIME_UP } from '../../js/sound.js'
import { celebrate } from '../../js/celebrate.js'
import { mountAd } from '../../js/ad.js'
import { createHall } from '../../js/scores.js'
import { createShare } from '../../js/share.js'
import { createShell } from '../../js/shell.js'
import { popBadge, flashCells, shakeEl } from '../../js/fx.js'
import { makeT } from '../../js/lang.js'
import * as dicts from './strings.js'
import { createTimer, startTimer, pauseTimer, timerMs, isRunning, formatTime } from '../../js/timer.js'
import {
  MAX_LEVEL, clampLevel, generateAsync, createBoard, isFixed, legalMask, openMask, has,
  place, erase, toggleMark, undo, isFull, checkDone, wrongCells, stuckCells,
  canErase, canUndo, pressableMask, expertLimitMs,
  ROW_OF, COL_OF, BOX_OF,
} from './logic.js'

const BEST_KEY = 'bomnal-sudoku-best-v1' // 보통 모드 레벨별 최고 기록 (예전부터 쓰던 키 그대로)
const PREF_KEY = 'bomnal-sudoku-pref-v1'
const SOUND_KEY = 'bomnal-sudoku-sound-v1'
const MODE_KEY = 'bomnal-sudoku-mode-v1'
const EXPERT_KEY = 'bomnal-sudoku-expert-v1' // 전문가 모드 { level, clears: { 레벨: 푼 수 }, best: { 레벨: ms } }
const CELEBRATE_MS = 2600 // 폭죽이 터지는 동안
const NEXT_AFTER_MS = 5000 // 그 뒤 새 문제로 넘어간다 ('기록 공유'를 누를 틈을 둔다. 누르면 넘어가지 않는다)
const LOW_MS = 60000 // 남은 시간이 이보다 적으면 시계가 빨개진다

const TUNES = {
  place: [[880, 0.05, 0]],
  mark: [[520, 0.05, 0]],
  erase: [[420, 0.05, 0]],
  go: GO,
  over: TIME_UP,
  // 빵빠레
  fanfare: FANFARE,
}

const t = makeT(dicts)
const $ = (sel) => document.querySelector(sel)
const boardBox = $('#board')
const wrapBox = boardBox.parentElement
const numpad = $('#numpad')
const levelBox = $('#levels')
const timerBox = $('#timer')
const leftBox = $('#left')
const noteBox = $('#note')
const pauseBtn = $('#pause')
const newBtn = $('#new')
const markBtn = $('#markmode')
const eraseBtn = $('#erase')
const undoBtn = $('#undo')
const candBtn = $('#cands')
const soundBtn = $('#sound')
const confetti = $('#confetti')
const modeBtns = { normal: $('#mode-normal'), expert: $('#mode-expert') }
const clockBox = $('#clock')
const coverBox = $('#cover')
const coverGo = $('#cover-go')
const hallHere = $('#hall-here')

const Sound = createSound(SOUND_KEY, TUNES)
const hall = createHall('sudoku')
const share = createShare({ wrap: wrapBox, game: t('봄날 스도쿠'), path: '/games/sudoku/', onOpen: () => holdForShare() })
const shell = createShell({ gameId: 'sudoku' })
const limitMs = (lv, cl) => Math.round(expertLimitMs(lv, cl) * (shell.isEasy() ? 1.35 : 1))

// 다음에 와도 그대로이길 바라는 설정은 pref, 이번 판에만 쓰는 것은 view
const pref = { level: 3, candidates: true, ...store.read(PREF_KEY, {}) }
pref.level = clampLevel(pref.level)
const bests = store.read(BEST_KEY, {})
const expert = { level: 3, clears: {}, best: {}, ...store.read(EXPERT_KEY, {}) }
expert.level = clampLevel(expert.level)
// 망가진 저장값(null 등)은 빈 기록으로
for (const k of ['clears', 'best']) if (!expert[k] || typeof expert[k] !== 'object') expert[k] = {}
let mode = store.read(MODE_KEY, 'normal') === 'expert' ? 'expert' : 'normal'
const isExpert = () => mode === 'expert'
// 지금 모드의 레벨 - 보통·전문가는 레벨을 따로 기억한다
const level = () => (isExpert() ? expert.level : pref.level)
// 방문 통계 이벤트 - 전문가 모드는 이름에 expert 를 넣는다 (sudoku_start / sudoku_expert_start …)
const logEvent = (name) => track(isExpert() ? `sudoku_expert_${name}` : `sudoku_${name}`)

const view = {
  board: null,
  timer: createTimer(),
  selected: -1,
  markMode: false,
  busy: false,
  paused: false,
  nextPuzzle: 0, // 다 푼 뒤 새 문제로 넘어가려고 걸어 둔 예약
  holdNext: false, // '기록 공유'를 눌렀다 - 자동으로 넘어가지 않는다
  started: true, // 전문가 모드에서 '눌러서 시작'을 눌렀는지 (보통 모드는 늘 true)
  over: false, // 전문가 모드에서 시간이 다 됐다
  limit: 0, // 전문가 모드 제한 시간 (ms)
}

/* ---------- 칸·숫자판 만들기 (한 번만) ---------- */

const cells = []
const baseClass = []  // 칸마다 안 바뀌는 클래스 (3×3 경계선)
const candTags = []   // 칸마다 후보 숫자 9개. 다시 만들지 않고 보이고 숨기기만 한다
const faces = []      // 칸 안의 큰 숫자

for (let i = 0; i < 81; i++) {
  const cell = document.createElement('button')
  cell.type = 'button'
  const edges =
    (COL_OF[i] % 3 === 2 && COL_OF[i] !== 8 ? ' edge-right' : '') +
    (ROW_OF[i] % 3 === 2 && ROW_OF[i] !== 8 ? ' edge-bottom' : '')
  baseClass.push('cell' + edges)
  cell.className = baseClass[i]

  const face = document.createElement('span')
  face.className = 'face'
  const notes = document.createElement('span')
  notes.className = 'cands'
  const tags = []
  for (let d = 1; d <= 9; d++) {
    const tag = document.createElement('i')
    tag.style.gridArea = `${Math.ceil(d / 3)} / ${((d - 1) % 3) + 1}`
    tag.textContent = String(d)
    tag.hidden = true // 첫 render 전까지 1~9가 전부 보이지 않게
    notes.appendChild(tag)
    tags.push(tag)
  }
  cell.append(face, notes)
  cell.addEventListener('click', () => select(i))
  boardBox.appendChild(cell)
  cells.push(cell)
  faces.push(face)
  candTags.push(tags)
}

const padKeys = []
for (let d = 1; d <= 9; d++) {
  const key = document.createElement('button')
  key.type = 'button'
  key.className = 'num'
  key.textContent = String(d)
  key.addEventListener('click', () => useDigit(d))
  numpad.appendChild(key)
  padKeys.push(key)
}

const levelButtons = []
levelBox.style.setProperty('--levels', String(MAX_LEVEL))
for (let lv = 1; lv <= MAX_LEVEL; lv++) {
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'lv'
  btn.textContent = String(lv)
  btn.setAttribute('aria-label', t('난이도 {n}레벨', { n: lv }))
  btn.addEventListener('click', () => newPuzzle(lv))
  levelBox.appendChild(btn)
  levelButtons.push(btn)
}

/* ---------- 문제 내기 ---------- */

// go: 전문가 모드에서 '눌러서 다시'로 온 것 - 문제가 나오면 '눌러서 시작' 없이 바로 시계를 돌린다
async function newPuzzle(lv, { go = false } = {}) {
  if (view.busy) return
  clearTimeout(view.nextPuzzle) // 자동으로 넘어가려던 예약이 있으면 거둔다
  view.busy = true
  if (isExpert()) {
    expert.level = clampLevel(lv)
    store.write(EXPERT_KEY, expert)
  } else {
    pref.level = clampLevel(lv)
    store.write(PREF_KEY, pref)
  }
  view.selected = -1
  view.paused = false
  view.timer = createTimer()
  view.holdNext = false
  view.over = false
  view.started = !isExpert()
  view.limit = isExpert() ? limitMs(level(), expert.clears[level()] ?? 0) : 0
  share.hide()
  coverBox.hidden = true

  note(t('{n}레벨 문제를 만드는 중…', { n: level() }))
  if (!isExpert()) hall.show(level())
  lockButtons(true)

  const made = await generateAsync(level())
  view.board = createBoard(made)

  lockButtons(false)
  view.busy = false
  if (!isExpert()) logEvent('start')
  if (isExpert() && go) begin()
  else if (isExpert()) showCover('start')
  else note(hintLine())
  render()
}

function lockButtons(locked) {
  for (const btn of levelButtons) btn.disabled = locked
  newBtn.disabled = locked
  for (const btn of Object.values(modeBtns)) btn.disabled = locked
}

const hintLine = () => {
  if (isExpert()) {
    const best = expert.best[level()]
    const parts = [t('전문가 {n}레벨', { n: level() }), t('{time} 안에', { time: formatTime(view.limit) }), best && t('최고 {time}', { time: formatTime(best) })]
    return parts.filter(Boolean).join(' · ')
  }
  const best = bests[level()]
  return best ? t('{n}레벨 최고 기록 {time}', { n: level(), time: formatTime(best) }) : t('{n}레벨 - 첫 기록을 남겨 보세요', { n: level() })
}

/* ---------- 전문가 모드: 눌러서 시작 · 시간 끝 ---------- */

// 판을 가리는 덮개. kind 'start' 눌러서 시작 · 'over' 시간이 다 됐다
function showCover(kind) {
  coverBox.dataset.kind = kind
  if (kind === 'start') {
    $('#cover-title').textContent = t('전문가 {n}레벨', { n: level() })
    $('#cover-sub').textContent = t('{time} 안에 풀기', { time: formatTime(view.limit) })
    coverGo.textContent = t('눌러서 시작')
    note(t('전문가 {n}레벨 - 누르면 시계가 돕니다', { n: level() }))
  } else {
    $('#cover-title').textContent = t('시간이 다 됐어요')
    $('#cover-sub').textContent = t('{n}레벨 새 문제로 다시 합니다', { n: level() })
    coverGo.textContent = t('눌러서 다시')
  }
  coverBox.hidden = false
  coverGo.focus({ preventScroll: true })
  render()
}

function coverAction() {
  if (coverBox.hidden || view.busy) return
  if (coverBox.dataset.kind === 'start') begin()
  else newPuzzle(level(), { go: true })
}

function begin() {
  coverBox.hidden = true
  view.started = true
  startTimer(view.timer, Date.now())
  logEvent('start')
  Sound.play('go')
  note(hintLine())
  // 문제를 만드는 사이 다른 탭으로 갔으면 시계를 켠 채 바로 멈춘다 (가린 탭에서 시간이 흐르지 않게)
  if (document.hidden) togglePause()
  render()
}

function expire() {
  view.over = true
  view.selected = -1
  pauseTimer(view.timer, Date.now())
  logEvent('over')
  Sound.play('over')
  note(t('시간이 다 됐어요. 누르면 {n}레벨 새 문제로 다시 합니다', { n: level() }))
  showCover('over')
}

// 남은 시간 (ms). 전문가 모드가 아니면 0
const timeLeft = () => (isExpert() ? Math.max(0, view.limit - timerMs(view.timer, Date.now())) : 0)

/* ---------- 고르기·넣기 ---------- */

// 지금 판을 만질 수 있나 (전문가 모드 시작 전·시간 끝에는 못 만진다)
const playable = () => view.board && !view.paused && view.started && !view.over

function select(i) {
  if (!playable()) return
  view.selected = view.selected === i ? -1 : i
  render()
}

function celebrateUnits(board, i) {
  const r = Math.floor(i / 9)
  const c = i % 9
  const br = Math.floor(r / 3) * 3
  const bc = Math.floor(c / 3) * 3
  const cells = boardBox.children
  const complete = (idxs) => idxs.every((k) => board.values[k] > 0) && new Set(idxs.map((k) => board.values[k])).size === 9
  const row = Array.from({ length: 9 }, (_, k) => r * 9 + k)
  const col = Array.from({ length: 9 }, (_, k) => k * 9 + c)
  const box = Array.from({ length: 9 }, (_, k) => (br + Math.floor(k / 3)) * 9 + (bc + (k % 3)))
  const hits = []
  if (complete(row)) hits.push(...row)
  if (complete(col)) hits.push(...col)
  if (complete(box)) hits.push(...box)
  if (hits.length) {
    flashCells([...new Set(hits)].map((k) => cells[k]))
    popBadge(wrapBox, t('✨ 줄·상자 완성!'), { tone: 'gold' })
  }
}

function useDigit(d) {
  const board = view.board
  const i = view.selected
  if (!playable() || !has(pressableMask(board, i, view.markMode), d)) return

  const ok = view.markMode ? toggleMark(board, i, d) : place(board, i, d)
  if (!ok) return // 못 넣는 수였다면 시계도 건드리지 않는다
  Sound.play(view.markMode ? 'mark' : 'place')
  startTimer(view.timer, Date.now())
  if (!view.markMode) {
    finishCheck()
    render()
    if (!view.over) celebrateUnits(board, i)
    return
  }
  render()
}

function eraseCell() {
  if (!playable()) return
  if (!erase(view.board, view.selected)) return
  Sound.play('erase')
  render()
}

function finishCheck() {
  const board = view.board
  if (!isFull(board)) return
  if (checkDone(board)) {
    pauseTimer(view.timer, Date.now())
    const ms = timerMs(view.timer, Date.now())
    const lv = level()
    let detail
    if (isExpert()) {
      const left = timeLeft()
      expert.clears[lv] = (expert.clears[lv] ?? 0) + 1
      const best = expert.best[lv]
      const record = !best || ms < best
      if (record) expert.best[lv] = ms
      store.write(EXPERT_KEY, expert)
      const leftText = t('{time} 남기고', { time: formatTime(left) })
      detail = [leftText, record && t('최고 기록')].filter(Boolean).join(' · ')
      const next = t('다음은 {time} 안에', { time: formatTime(limitMs(lv, expert.clears[lv])) })
      note([t('완성! {time}', { time: formatTime(ms) }), record ? `${leftText} - ${t('최고 기록이에요')}` : leftText, next].join(' · '))
    } else {
      const best = bests[lv]
      const record = !best || ms < best
      if (record) {
        bests[lv] = ms
        store.write(BEST_KEY, bests)
      }
      detail = record ? t('최고 기록') : t('최고 기록 {time}', { time: formatTime(best) })
      const done = t('완성! {time}', { time: formatTime(ms) })
      const vs = record ? `${done} - ${t('최고 기록이에요')}` : `${done} · ${t('최고 {time}', { time: formatTime(best) })}`
      note(`${vs} · ${t('곧 새 문제로 넘어갑니다')}`)
    }
    logEvent('clear')
    Sound.play('fanfare')
    celebrate(confetti, { duration: CELEBRATE_MS })
    share.show({ mode, headline: t('{n}레벨 {time}', { n: lv, time: formatTime(ms) }), detail, shot: () => gridShot(board) })
    // 1~5등에 들면 이니셜을 받고(보통 모드만), 창을 닫은 뒤에 새 문제로 넘어간다
    // (그사이 다른 문제를 골랐거나 '기록 공유'를 눌렀으면 넘기지 않는다)
    const offered = isExpert() ? Promise.resolve() : hall.offer(lv, ms)
    offered.then(() => {
      if (view.board === board && !view.holdNext) view.nextPuzzle = setTimeout(() => newPuzzle(level()), NEXT_AFTER_MS)
    })
  } else {
    shakeEl(boardBox)
    note(t('다 채웠지만 틀린 칸이 있어요. 빨간 칸을 다시 보세요.'))
  }
}

// '기록 공유'를 누르면 자동으로 새 문제로 넘어가지 않는다 (공유하는 사이 판이 바뀌지 않게)
function holdForShare() {
  view.holdNext = true
  clearTimeout(view.nextPuzzle)
  note(t('공유를 마치면 새 문제를 누르세요'))
}

// 공유 카드에 넣을 다 푼 판 - 주어진 숫자는 진하게, 내가 넣은 숫자는 초록으로 (늘 밝은 색)
function gridShot(board) {
  const S = 60
  const pad = 6
  const cv = document.createElement('canvas')
  cv.width = cv.height = S * 9 + pad * 2
  const ctx = cv.getContext('2d')
  ctx.fillStyle = '#fffdf8'
  ctx.fillRect(0, 0, cv.width, cv.height)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (let i = 0; i < 81; i++) {
    const x = pad + COL_OF[i] * S
    const y = pad + ROW_OF[i] * S
    const fixed = isFixed(board, i)
    if (fixed) {
      ctx.fillStyle = '#f0e9dc'
      ctx.fillRect(x, y, S, S)
    }
    ctx.fillStyle = fixed ? '#3a322c' : '#5e6d52'
    ctx.font = `${fixed ? 800 : 600} 32px Pretendard, "Malgun Gothic", sans-serif`
    ctx.fillText(String(board.grid[i] || ''), x + S / 2, y + S / 2 + 2)
  }
  for (let k = 0; k <= 9; k++) {
    const thick = k % 3 === 0
    ctx.strokeStyle = thick ? '#6b5f55' : '#e4dacb'
    ctx.lineWidth = thick ? 3 : 1
    ctx.beginPath()
    ctx.moveTo(pad + k * S, pad)
    ctx.lineTo(pad + k * S, pad + S * 9)
    ctx.moveTo(pad, pad + k * S)
    ctx.lineTo(pad + S * 9, pad + k * S)
    ctx.stroke()
  }
  return cv
}

/* ---------- 그리기 ---------- */

function render() {
  const board = view.board
  // 멈춤·전문가 시작 전·시간 끝에는 판을 가린다 (덮개 뒤에서 미리 풀어 두지 못하게)
  boardBox.classList.toggle('paused', view.paused || (isExpert() && !view.started) || view.over)
  showMode()
  if (!board) return

  const sel = view.selected
  const selDigit = sel >= 0 ? board.grid[sel] : 0
  // 넣자마자 빨개지면 찍어 보고 지우는 식으로 풀 수 있다. 다 채운 뒤에만 짚어 준다.
  const wrong = new Set(!board.done && isFull(board) ? wrongCells(board) : [])
  const stuck = new Set(board.done ? [] : stuckCells(board))

  for (let i = 0; i < 81; i++) {
    const cell = cells[i]
    const value = board.grid[i]
    const fixed = isFixed(board, i)

    let klass = baseClass[i]
    if (fixed) klass += ' fixed'
    if (i === sel) klass += ' on'
    else if (sel >= 0 && (ROW_OF[i] === ROW_OF[sel] || COL_OF[i] === COL_OF[sel] || BOX_OF[i] === BOX_OF[sel])) {
      klass += ' near'
    }
    if (value && selDigit && value === selDigit) klass += ' same'
    if (wrong.has(i)) klass += ' wrong'
    if (stuck.has(i)) klass += ' stuck'
    if (cell.className !== klass) cell.className = klass

    const label = t('{r}행 {c}열 {v}', { r: ROW_OF[i] + 1, c: COL_OF[i] + 1, v: value || t('빈칸') })
    if (cell.getAttribute('aria-label') !== label) cell.setAttribute('aria-label', label)

    const face = value ? String(value) : ''
    if (faces[i].textContent !== face) faces[i].textContent = face
    // 빈칸에는 넣을 수 있는 수(내가 X 친 것은 빼고)를 작게 보여 준다
    const notes = !value && pref.candidates ? openMask(board, i) : 0
    const tags = candTags[i]
    for (let d = 1; d <= 9; d++) {
      const hide = !has(notes, d)
      if (tags[d - 1].hidden !== hide) tags[d - 1].hidden = hide
    }
  }

  // 무엇을 누를 수 있는지는 규칙 쪽(logic.js)이 정한다
  const open = playable() ? pressableMask(board, sel, view.markMode) : 0
  const legal = sel < 0 ? 0 : legalMask(board, sel)
  for (let d = 1; d <= 9; d++) {
    const key = padKeys[d - 1]
    const marked = has(board.marks[sel] ?? 0, d)
    key.disabled = !has(open, d)
    key.classList.toggle('marked', marked && has(legal, d))
    key.classList.toggle('blocked', sel >= 0 && !has(legal, d))
    key.setAttribute('aria-pressed', String(marked))
  }

  const left = board.grid.reduce((n, v) => (v ? n : n + 1), 0)
  leftBox.textContent = board.done ? t('완성') : t('빈칸 {n}', { n: left })
  for (let lv = 1; lv <= MAX_LEVEL; lv++) levelButtons[lv - 1].classList.toggle('on', lv === level())
  markBtn.classList.toggle('on', view.markMode)
  markBtn.setAttribute('aria-pressed', String(view.markMode))
  candBtn.classList.toggle('on', pref.candidates)
  candBtn.setAttribute('aria-pressed', String(pref.candidates))
  undoBtn.disabled = !playable() || !canUndo(board)
  eraseBtn.disabled = !playable() || !canErase(board, sel)
  pauseBtn.textContent = view.paused ? t('이어서 하기') : t('잠깐 멈춤')
  pauseBtn.disabled = (!isRunning(view.timer) && !view.paused) || view.over
}

const note = (text) => {
  noteBox.textContent = text
}

/* ---------- 모드 ---------- */

function showMode() {
  for (const [m, btn] of Object.entries(modeBtns)) btn.setAttribute('aria-pressed', String(m === mode))
  clockBox.hidden = !isExpert()
  hallHere.hidden = isExpert() // 명예의 전당은 보통 모드 기록만
}

function setMode(next) {
  if (next === mode || view.busy) return
  mode = next
  store.write(MODE_KEY, mode)
  newPuzzle(level())
}
modeBtns.normal.addEventListener('click', () => setMode('normal'))
modeBtns.expert.addEventListener('click', () => setMode('expert'))

/* ---------- 타이머 ---------- */

let shownClock = ''
setInterval(() => {
  const shown = formatTime(timerMs(view.timer, Date.now()))
  if (timerBox.textContent !== shown) timerBox.textContent = shown // 4번 중 3번은 같은 글자다
  if (!isExpert()) return
  // 전문가 모드: 남은 시간을 세고, 다 되면 끝
  if (view.started && !view.over && view.board && !view.board.done && timeLeft() <= 0) expire()
  const left = view.limit ? timeLeft() : 0
  const text = `⏱ ${formatTime(view.started ? left + 999 : view.limit)}` // 남은 초는 올려서 (0:00 이 되면 끝)
  if (text !== shownClock) {
    shownClock = text
    clockBox.textContent = text
  }
  clockBox.classList.toggle('low', view.started && !view.over && !view.board?.done && left < LOW_MS)
}, 250)

function togglePause() {
  if (!view.board || view.over) return
  if (view.paused) {
    view.paused = false
    startTimer(view.timer, Date.now())
    note(hintLine())
  } else {
    if (!isRunning(view.timer)) return
    pauseTimer(view.timer, Date.now())
    view.paused = true
    view.selected = -1
    note(t('멈춰 두었어요. 이어서 하기를 누르세요.'))
  }
  render()
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden && isRunning(view.timer) && !view.paused) togglePause()
})

/* ---------- 버튼 ---------- */

pauseBtn.addEventListener('click', togglePause)
newBtn.addEventListener('click', () => newPuzzle(level()))
eraseBtn.addEventListener('click', eraseCell)
undoBtn.addEventListener('click', () => {
  if (playable() && canUndo(view.board) && undo(view.board)) render()
})
markBtn.addEventListener('click', () => {
  view.markMode = !view.markMode
  note(view.markMode ? t('X 표시 모드 - 숫자를 누르면 X 를 켜고 끕니다.') : t('숫자 넣기 모드'))
  render()
})
bindSoundButton(soundBtn, Sound)
coverBox.addEventListener('click', coverAction)

candBtn.addEventListener('click', () => {
  pref.candidates = !pref.candidates
  store.write(PREF_KEY, pref)
  render()
})

/* ---------- 키보드 ---------- */

const MOVES = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -9, ArrowDown: 9 }

window.addEventListener('keydown', (e) => {
  if (!view.board) return
  if (e.ctrlKey && e.code === 'KeyZ') {
    if (playable() && canUndo(view.board) && undo(view.board)) render()
    return
  }
  if (e.ctrlKey || e.altKey || e.metaKey) return
  // 덮개가 떠 있으면 엔터·스페이스로 시작/다시 (덮개 단추에 초점이 있으면 단추가 받는다)
  if (!coverBox.hidden && (e.code === 'Enter' || e.code === 'Space') && !e.target.closest?.('button')) {
    e.preventDefault()
    coverAction()
    return
  }

  if (e.code in MOVES) {
    e.preventDefault()
    if (!playable()) return
    if (view.selected < 0) {
      view.selected = e.code === 'ArrowUp' || e.code === 'ArrowLeft' ? 80 : 0
      render()
      return
    }
    const from = view.selected
    const next = from + MOVES[e.code]
    if (next < 0 || next > 80) return
    if (Math.abs(MOVES[e.code]) === 1 && ROW_OF[next] !== ROW_OF[from]) return // 좌우가 줄을 넘지 않게
    view.selected = next
    render()
    return
  }

  const digit = e.code.match(/^(?:Digit|Numpad)([1-9])$/)
  if (digit) {
    e.preventDefault()
    useDigit(+digit[1])
    return
  }
  if (e.code === 'Backspace' || e.code === 'Delete' || e.code === 'Digit0' || e.code === 'Numpad0') {
    e.preventDefault()
    eraseCell()
    return
  }
  if (e.code === 'KeyX') markBtn.click()
  if (e.code === 'KeyM') soundBtn.click()
  if (e.code === 'KeyP') togglePause()
  if (e.code === 'KeyN') newBtn.click()
})

/* ---------- 시작 ---------- */

newPuzzle(level())
// 광고는 처음부터 게임과 놀이 방법 사이에 둔다 (/js/ad.js)
mountAd()
