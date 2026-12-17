// 봄날 스도쿠 - 화면·입력 (규칙과 문제 만들기는 logic.js)
//
// 메인 모드는 90초: '눌러서 시작' → 1레벨 문제부터 전체 90초 카운트다운(js/ninety.js).
// 맞힌 칸으로 점수를 세고(정답·오답·줄 완성·판 완성 - logic.js SCORE90), 판을 완성하면
// 다음 레벨 문제로 저절로 넘어간다(시간 이월). 문제는 고정 씨앗이라 전원에게 같고,
// 끝나면 sudoku90 '90s' 리그에 점수를 올린다. 여유모드는 시간이 35% 늘고 글로벌 순위 제외.
// 연습 모드(기존 보통)는 순위 제외: 1~10레벨 골라 무제한으로, 레벨별 최고 시간만 이 브라우저에 남는다.
// 기록과 설정은 이 브라우저(localStorage)에만 남는다. (명예의 전당에 이니셜을 남길 때만 서버로 보낸다 - /js/scores.js)
import { track, store } from '../../js/browser.js'
import { createSound, bindSoundButton, FANFARE, GO, TIME_UP } from '../../js/sound.js'
import { celebrate } from '../../js/celebrate.js'
import { mountAd } from '../../js/ad.js'
import { createHall } from '../../js/scores.js'
import { createShare } from '../../js/share.js'
import { createShell } from '../../js/shell.js'
import { popBadge, flashCells, shakeEl } from '../../js/fx.js'
import { makeT, num } from '../../js/lang.js'
import * as dicts from './strings.js'
import { createTimer, startTimer, pauseTimer, timerMs, isRunning, formatTime } from '../../js/timer.js'
import { createNinety, startNinety, pauseNinety, remainingMs, mountNinetyBar } from '../../js/ninety.js'
import {
  MAX_LEVEL, clampLevel, generateAsync, createBoard, isFixed, legalMask, openMask, has,
  place, erase, toggleMark, undo, isFull, checkDone, wrongCells, stuckCells,
  canErase, canUndo, pressableMask,
  SCORE90, level90, createPuzzle90Async, createRun90, nextPuzzle90, scorePlace90, finalScore90,
  UNITS, ROW_OF, COL_OF, BOX_OF,
} from './logic.js'

const BEST_KEY = 'bomnal-sudoku-best-v1' // 연습 레벨별 최고 기록 (예전 보통 모드 키 그대로)
const BEST90_KEY = 'bomnal-sudoku-90-best-v1' // 90초 최고 점수
const PREF_KEY = 'bomnal-sudoku-pref-v1'
const SOUND_KEY = 'bomnal-sudoku-sound-v1'
const MODE_KEY = 'bomnal-sudoku-mode-v1' // '90s' | 'practice' (예전 normal·expert 값은 90초로 연다)
const CELEBRATE_MS = 2600 // 연습에서 폭죽이 터지는 동안
const CLEAR90_MS = 700 // 90초에서 판을 완성하고 다음 문제를 까는 사이 (시계는 계속 간다)
const NEXT_AFTER_MS = 5000 // 연습: 그 뒤 새 문제로 넘어간다 ('기록 공유'를 누를 틈을 둔다. 누르면 넘어가지 않는다)

const TUNES = {
  place: [[880, 0.05, 0]],
  wrong: [[220, 0.09, 0]],
  unit: [[784, 0.06, 0], [1047, 0.1, 70]],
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
const modeBtns = { '90s': $('#mode-90'), practice: $('#mode-practice') }
const ninetyBox = $('#ninety')
const ninetyBar = mountNinetyBar(ninetyBox)
const coverBox = $('#cover')
const coverGo = $('#cover-go')
const hallHere = $('#hall-here')

const Sound = createSound(SOUND_KEY, TUNES)
// 명예의 전당은 90초 리그(sudoku90 '90s' 판)만 쓴다. 연습은 글로벌 순위 제외,
// 예전 레벨별 시간 판(sudoku)은 과거 기록용으로 scores-rules 에만 남긴다
const hall = createHall('sudoku90')
const share = createShare({ wrap: wrapBox, game: t('봄날 스도쿠'), path: '/games/sudoku/', onOpen: () => holdForShare() })
let mode = store.read(MODE_KEY, '90s') === 'practice' ? 'practice' : '90s'
const is90 = () => mode === '90s'
const shell = createShell({
  gameId: 'sudoku',
  onAccessibilityChange: (state) => {
    // 90초 도중에 여유모드를 켜면 남은 판 전체를 35% 늘리고 순위에서는 뺀다 (짝맞추기와 같은 방식)
    if (!state.easyMode || !is90() || !view.started || view.finished || view.run90?.extended) return
    view.ninety.durationMs = Math.round(view.ninety.durationMs * 1.35)
    view.run90.easy = true
    view.run90.extended = true
  },
})

// 다음에 와도 그대로이길 바라는 설정은 pref, 이번 판에만 쓰는 것은 view
const pref = { level: 3, candidates: true, ...store.read(PREF_KEY, {}) }
pref.level = clampLevel(pref.level)
const bests = store.read(BEST_KEY, {})
// 방문 통계 이벤트 - 90초는 이름에 90 을 넣는다 (sudoku_90_start / sudoku_start …)
const logEvent = (name) => track(is90() ? `sudoku_90_${name}` : `sudoku_${name}`)

const view = {
  board: null,
  timer: createTimer(), // 연습 시계
  ninety: createNinety(), // 90초 카운트다운
  run90: null, // 90초 점수 상태 (logic.js createRun90 + easy·extended)
  puzzle90: 0, // 90초에서 몇 번째 문제인가 (0부터, 레벨은 level90)
  finalScore: 0,
  selected: -1,
  markMode: false,
  busy: false, // 문제를 만드는 중
  paused: false,
  nextTimer: 0, // 다음 문제로 넘어가려고 걸어 둔 예약
  holdNext: false, // 연습에서 '기록 공유'를 눌렀다 - 자동으로 넘어가지 않는다
  waiting: false, // 90초 '눌러서 시작'을 기다리는 중
  started: false, // 90초 시작을 눌렀다
  finished: false, // 90초가 끝났다
  pendingAdvance: false, // 90초 판 완성 뒤 멈춰 있어 다음 문제를 미뤄 둔 상태
  seq: 0, // 판을 새로 열 때마다 오른다 - 늦게 끝난 문제 만들기가 새 판을 덮지 않게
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
  btn.addEventListener('click', () => newPractice(lv))
  levelBox.appendChild(btn)
  levelButtons.push(btn)
}

/* ---------- 판 깔기 ---------- */

function deal(made) {
  view.board = createBoard(made)
  view.selected = -1
  view.markMode = false
  view.paused = false
  view.holdNext = false
  render()
}

function lockButtons(locked) {
  for (const btn of levelButtons) btn.disabled = locked
  newBtn.disabled = locked
  for (const btn of Object.values(modeBtns)) btn.disabled = locked
  coverGo.disabled = locked
}

const hintLine = () => {
  if (is90()) return t('{n}레벨 문제 - 빈칸을 채우세요', { n: level90(view.puzzle90) })
  const best = bests[pref.level]
  return best
    ? t('{n}레벨 최고 기록 {time}', { n: pref.level, time: formatTime(best) })
    : t('{n}레벨 - 첫 기록을 남겨 보세요', { n: pref.level })
}

// 연습 판 하나를 새로 낸다 (레벨 골라 무제한, 순위는 없다)
async function newPractice(lv) {
  if (view.busy) return
  clearTimeout(view.nextTimer)
  const seq = ++view.seq
  view.busy = true
  pref.level = clampLevel(lv)
  store.write(PREF_KEY, pref)
  view.timer = createTimer()
  view.waiting = false
  view.started = false
  view.finished = false
  view.pendingAdvance = false
  share.hide()
  coverBox.hidden = true
  note(t('{n}레벨 문제를 만드는 중…', { n: pref.level }))
  lockButtons(true)
  render()

  const made = await generateAsync(pref.level)
  if (seq !== view.seq) return
  view.busy = false
  lockButtons(false)
  logEvent('start')
  deal(made)
  note(hintLine())
}

/* ---------- 90초 한 판 ---------- */

// 90초 문제는 씨앗이 고정이라 한 번 만들면 계속 같은 문제다 - 만들어 둔 것을 재사용하고,
// 다음 문제는 푸는 동안 미리 만들어 둔다 (판 완성 뒤 기다림이 시계를 먹지 않게)
const puzzleCache = new Map()
const puzzlePending = new Map()
function puzzle90At(n) {
  if (puzzleCache.has(n)) return Promise.resolve(puzzleCache.get(n))
  if (!puzzlePending.has(n)) {
    puzzlePending.set(
      n,
      createPuzzle90Async(n).then((made) => {
        puzzleCache.set(n, made)
        puzzlePending.delete(n)
        return made
      }),
    )
  }
  return puzzlePending.get(n)
}
const prefetch90 = (n) => void puzzle90At(n).catch(() => {})

// 90초 한 판을 새로 연다 (아직 시작 전 - 눌러야 시계가 간다)
async function newRun90() {
  clearTimeout(view.nextTimer)
  const seq = ++view.seq
  view.busy = true
  view.puzzle90 = 0
  view.run90 = { ...createRun90(), easy: false, extended: false }
  view.ninety = createNinety()
  view.finalScore = 0
  view.paused = false
  view.started = false
  view.waiting = true
  view.finished = false
  view.pendingAdvance = false
  share.hide()
  note(t('{n}레벨 문제를 만드는 중…', { n: level90(0) }))
  lockButtons(true)
  showCover('start')
  render()

  const made = await puzzle90At(0)
  if (seq !== view.seq) return
  view.busy = false
  lockButtons(false)
  deal(made)
  showCover('start')
  prefetch90(1)
}

function begin90() {
  if (!view.waiting || view.busy || !view.board) return
  coverBox.hidden = true
  view.waiting = false
  view.started = true
  view.run90.easy = shell.isEasy()
  view.run90.extended = view.run90.easy
  view.ninety = createNinety(view.run90.easy ? Math.round(90_000 * 1.35) : 90_000)
  startNinety(view.ninety, performance.now())
  logEvent('start')
  Sound.play('go')
  note(hintLine())
  // 문제를 만드는 사이 다른 탭으로 갔으면 시계를 켠 채 바로 멈춘다 (가린 탭에서 시간이 흐르지 않게)
  if (document.hidden) togglePause()
  render()
}

// 판을 가리는 덮개. kind 'start' 눌러서 시작 · 'over' 90초 끝
function showCover(kind) {
  coverBox.dataset.kind = kind
  if (kind === 'start') {
    const best = store.read(BEST90_KEY, 0)
    $('#cover-title').textContent = t('90초 게임')
    $('#cover-sub').textContent = best
      ? `${t('90초 동안 맞힌 칸으로 점수를 모으세요')} · ${t('최고 {n}점', { n: num(best) })}`
      : t('90초 동안 맞힌 칸으로 점수를 모으세요')
    coverGo.textContent = t('눌러서 시작')
    if (!view.busy) note(t('90초 게임 - 누르면 시계가 돕니다'))
  } else {
    $('#cover-title').textContent = t('90초 끝!')
    $('#cover-sub').textContent = t('{score}점 · 맞힌 칸 {n}개', { score: num(view.finalScore), n: view.run90.correct })
    coverGo.textContent = t('한 번 더')
  }
  coverBox.hidden = false
  if (!view.busy) coverGo.focus({ preventScroll: true })
  render()
}

async function coverAction() {
  if (coverBox.hidden || view.busy) return
  if (coverBox.dataset.kind === 'start') begin90()
  else {
    await newRun90()
    if (is90()) begin90()
  }
}

// 90초가 끝났다. 부분 진행까지 점수로 세고 90초 리그에 올린다 (여유모드는 글로벌 제외)
function finish90() {
  if (!view.run90 || view.finished) return
  view.finished = true
  view.pendingAdvance = false
  clearTimeout(view.nextTimer)
  pauseNinety(view.ninety, performance.now())
  view.finalScore = finalScore90(view.run90)
  logEvent('finish')
  Sound.play('over')
  if (Sound.on) navigator.vibrate?.([60, 40, 60])
  if (view.finalScore > 0) celebrate(confetti, { duration: 1200 })
  const best = store.read(BEST90_KEY, 0)
  const isBest = view.finalScore > best
  if (isBest) store.write(BEST90_KEY, view.finalScore)
  note(
    t('90초 끝! {score}점, 맞힌 칸 {n}개. 화면을 누르면 한 번 더', {
      score: num(view.finalScore),
      n: view.run90.correct,
    }) + (isBest ? ` - ${t('최고 기록')}` : ''),
  )
  share.show({
    mode: '90s',
    headline: t('{n}점', { n: num(view.finalScore) }),
    detail: t('맞힌 칸 {n}개 · 완성 {m}판', { n: view.run90.correct, m: view.run90.cleared }),
    shot: () => gridShot(view.board),
  })
  if (view.finalScore >= SCORE90.correct) {
    // 여유모드로 늘린 판은 내 기기 기록만 (짝맞추기와 같은 방식 - 켜진 채면 hall.offer 가 알아서 뺀다)
    if (view.run90.easy && !shell.isEasy()) {
      shell.saveLocalRank('90s', { score: view.finalScore, display: t('{n}점', { n: num(view.finalScore) }), label: t('여유모드') })
    } else hall.offer('90s', view.finalScore)
  }
  showCover('over')
}

// 90초에서 판을 완성했다 - 잠깐 보여 주고 저절로 다음 레벨 문제 (시간은 그대로 이어진다)
function clear90() {
  logEvent('clear')
  celebrate(confetti, { duration: 900 })
  note(t('{n}레벨 완성! +{bonus}점', { n: level90(view.puzzle90), bonus: num(SCORE90.clear) }))
  view.nextTimer = setTimeout(advance90, CLEAR90_MS)
}

async function advance90() {
  if (view.finished || !is90()) return
  if (view.paused) {
    view.pendingAdvance = true // 멈춘 동안 다음 문제가 흘러가지 않게
    return
  }
  view.pendingAdvance = false
  const seq = view.seq
  view.busy = true
  view.puzzle90 += 1
  const made = await puzzle90At(view.puzzle90) // 미리 만들어 둬서 보통 바로 온다
  if (seq !== view.seq) return // 새 판이 열렸다 - busy 는 그쪽이 맡는다
  view.busy = false
  if (view.finished || !is90()) return
  nextPuzzle90(view.run90)
  deal(made)
  note(hintLine())
  prefetch90(view.puzzle90 + 1)
}

/* ---------- 고르기·넣기 ---------- */

// 지금 판을 만질 수 있나 (90초 시작 전·끝난 뒤·문제를 만드는 중에는 못 만진다)
const playable = () =>
  view.board && !view.paused && !view.busy && (!is90() || (view.started && !view.finished && !view.waiting))

function select(i) {
  if (!playable()) return
  view.selected = view.selected === i ? -1 : i
  render()
}

// 연습: 줄·상자를 다 채우면 반짝인다 (90초는 점수와 함께 scorePlace90 이 알려 준다)
function celebrateUnits(board, i) {
  const complete = (idxs) => idxs.every((k) => board.grid[k] > 0) && new Set(idxs.map((k) => board.grid[k])).size === 9
  const hits = []
  for (const u of [ROW_OF[i], 9 + COL_OF[i], 18 + BOX_OF[i]]) {
    if (complete(UNITS[u])) hits.push(...UNITS[u])
  }
  if (hits.length) {
    flashCells([...new Set(hits)].map((k) => cells[k]))
    popBadge(wrapBox, t('줄·상자 완성!'), { tone: 'sage' })
  }
}

function useDigit(d) {
  const board = view.board
  const i = view.selected
  if (!playable() || !has(pressableMask(board, i, view.markMode), d)) return
  if (is90() && !view.markMode && remainingMs(view.ninety, performance.now()) <= 0) {
    finish90()
    return
  }

  const ok = view.markMode ? toggleMark(board, i, d) : place(board, i, d)
  if (!ok) return // 못 넣는 수였다면 시계도 건드리지 않는다

  if (view.markMode) {
    Sound.play('mark')
    if (!is90()) startTimer(view.timer, Date.now())
    render()
    return
  }

  if (is90()) {
    const res = scorePlace90(view.run90, board, i, d)
    if (res.gain < 0) {
      Sound.play('wrong')
      if (Sound.on) navigator.vibrate?.(30)
    } else if (res.units.length) {
      Sound.play('unit')
      flashCells([...new Set(res.units.flatMap((u) => UNITS[u]))].map((k) => cells[k]))
      popBadge(wrapBox, t('줄·상자 완성! +{n}점', { n: num(res.units.length * SCORE90.unit) }), { tone: 'sage' })
    } else Sound.play('place')
    if (res.cleared) {
      checkDone(board)
      render()
      clear90()
      return
    }
    if (isFull(board)) note(t('다 채웠지만 틀린 칸이 있어요. 빨간 칸을 다시 보세요.'))
    render()
    return
  }

  Sound.play('place')
  startTimer(view.timer, Date.now())
  finishPractice()
  render()
  if (!board.done) celebrateUnits(board, i)
}

function eraseCell() {
  if (!playable()) return
  if (!erase(view.board, view.selected)) return
  Sound.play('erase')
  render()
}

// 연습에서 다 채웠을 때 - 맞으면 기록을 남기고, 틀리면 짚어 준다 (순위는 없다)
function finishPractice() {
  const board = view.board
  if (!isFull(board)) return
  if (checkDone(board)) {
    pauseTimer(view.timer, Date.now())
    const ms = timerMs(view.timer, Date.now())
    const lv = pref.level
    const best = bests[lv]
    const record = !best || ms < best
    if (record) {
      bests[lv] = ms
      store.write(BEST_KEY, bests)
    }
    const detail = record ? t('최고 기록') : t('최고 기록 {time}', { time: formatTime(best) })
    const done = t('완성! {time}', { time: formatTime(ms) })
    const vs = record ? `${done} - ${t('최고 기록이에요')}` : `${done} · ${t('최고 기록 {time}', { time: formatTime(best) })}`
    note(`${vs} · ${t('곧 새 문제로 넘어갑니다')}`)
    logEvent('clear')
    Sound.play('fanfare')
    celebrate(confetti, { duration: CELEBRATE_MS })
    share.show({ mode: 'practice', headline: t('{n}레벨 {time}', { n: lv, time: formatTime(ms) }), detail, shot: () => gridShot(board) })
    view.nextTimer = setTimeout(() => {
      if (view.board === board && !view.holdNext && !is90()) newPractice(lv)
    }, NEXT_AFTER_MS)
  } else {
    shakeEl(boardBox)
    note(t('다 채웠지만 틀린 칸이 있어요. 빨간 칸을 다시 보세요.'))
  }
}

// '기록 공유'를 누르면 연습에서 자동으로 새 문제로 넘어가지 않는다 (공유하는 사이 판이 바뀌지 않게)
function holdForShare() {
  if (is90()) return
  view.holdNext = true
  clearTimeout(view.nextTimer)
  note(t('공유를 마치면 새 문제를 누르세요'))
}

// 공유 카드에 넣을 판 - 주어진 숫자는 짙은 초록, 내가 넣은 숫자는 테라코타 (늘 밝은 크림 바탕)
function gridShot(board) {
  const S = 60
  const pad = 6
  const cv = document.createElement('canvas')
  cv.width = cv.height = S * 9 + pad * 2
  const ctx = cv.getContext('2d')
  ctx.fillStyle = '#FAF3E3'
  ctx.fillRect(0, 0, cv.width, cv.height)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (let i = 0; i < 81; i++) {
    const x = pad + COL_OF[i] * S
    const y = pad + ROW_OF[i] * S
    const fixed = isFixed(board, i)
    if (fixed) {
      ctx.fillStyle = '#EFE3CC'
      ctx.fillRect(x, y, S, S)
    }
    ctx.fillStyle = fixed ? '#2F4A3C' : '#C46A4A'
    ctx.font = `${fixed ? 800 : 600} 32px Pretendard, "Malgun Gothic", sans-serif`
    ctx.fillText(String(board.grid[i] || ''), x + S / 2, y + S / 2 + 2)
  }
  for (let k = 0; k <= 9; k++) {
    const thick = k % 3 === 0
    ctx.strokeStyle = thick ? '#2F4A3C' : '#D8CDB4'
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
  // 멈춤·90초 시작 전·끝난 뒤에는 판을 가린다 (덮개 뒤에서 미리 풀어 두지 못하게)
  boardBox.classList.toggle('paused', view.paused || (is90() && (view.waiting || view.finished)))
  showMode()
  if (!board) return

  const sel = view.selected
  const selDigit = sel >= 0 ? board.grid[sel] : 0
  // 연습은 넣자마자 빨개지면 찍어 보고 지우는 식으로 풀 수 있어 다 채운 뒤에 짚어 준다.
  // 90초는 점수가 바로 오르내리므로 맞힌 칸(초록)·틀린 칸(빨강)을 그 자리에서 보여 준다.
  const wrong = new Set(
    is90() ? wrongCells(board) : !board.done && isFull(board) ? wrongCells(board) : [],
  )
  const stuck = new Set(board.done ? [] : stuckCells(board))

  for (let i = 0; i < 81; i++) {
    const cell = cells[i]
    const value = board.grid[i]
    const fixed = isFixed(board, i)

    let klass = baseClass[i]
    if (fixed) klass += ' fixed'
    else if (is90() && value && value === board.solution[i]) klass += ' right'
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
  leftBox.textContent = board.done
    ? t('완성')
    : is90()
      ? t('{n}레벨 · 빈칸 {m}', { n: level90(view.puzzle90), m: left })
      : t('빈칸 {n}', { n: left })
  for (let lv = 1; lv <= MAX_LEVEL; lv++) levelButtons[lv - 1].classList.toggle('on', lv === pref.level)
  markBtn.classList.toggle('on', view.markMode)
  markBtn.setAttribute('aria-pressed', String(view.markMode))
  candBtn.classList.toggle('on', pref.candidates)
  candBtn.setAttribute('aria-pressed', String(pref.candidates))
  undoBtn.disabled = !playable() || !canUndo(board)
  eraseBtn.disabled = !playable() || !canErase(board, sel)
  pauseBtn.textContent = view.paused ? t('이어서 하기') : t('잠깐 멈춤')
  pauseBtn.disabled = is90()
    ? !view.started || view.finished || view.waiting
    : (!isRunning(view.timer) && !view.paused) || board.done
  newBtn.textContent = is90() ? t('다시') : t('새 문제')
}

const note = (text) => {
  noteBox.textContent = text
}

/* ---------- 모드 ---------- */

function showMode() {
  for (const [m, btn] of Object.entries(modeBtns)) btn.setAttribute('aria-pressed', String(m === mode))
  ninetyBox.hidden = !is90()
  timerBox.hidden = is90()
  levelBox.hidden = is90() // 레벨 고르기는 연습만 - 90초는 늘 1레벨부터
  hallHere.hidden = false // 명예의 전당(90초 리그)은 두 모드 다 보여 준다
}

function setMode(next) {
  if (next === mode || view.busy) return
  mode = next
  store.write(MODE_KEY, mode)
  hall.show('90s')
  if (is90()) newRun90()
  else newPractice(pref.level)
}
modeBtns['90s'].addEventListener('click', () => setMode('90s'))
modeBtns.practice.addEventListener('click', () => setMode('practice'))

/* ---------- 타이머 ---------- */

function clockTick() {
  if (is90()) {
    const now = performance.now()
    const shown = view.finished ? view.finalScore : Math.max(0, view.run90?.score ?? 0)
    ninetyBar.update(view.ninety, now, t('{n}점', { n: num(shown) }))
    if (view.started && !view.finished && !view.paused && remainingMs(view.ninety, now) <= 0) finish90()
    return
  }
  const shown = formatTime(timerMs(view.timer, Date.now()))
  if (timerBox.textContent !== shown) timerBox.textContent = shown // 4번 중 3번은 같은 글자다
}
;(function loop() {
  clockTick()
  setTimeout(loop, is90() && view.started && !view.finished ? 100 : 250)
})()

function togglePause() {
  if (!view.board || view.finished || view.waiting) return
  if (view.paused) {
    view.paused = false
    if (is90()) startNinety(view.ninety, performance.now())
    else startTimer(view.timer, Date.now())
    note(hintLine())
    if (view.pendingAdvance) advance90()
  } else {
    if (is90() ? !view.started : !isRunning(view.timer)) return
    if (is90()) pauseNinety(view.ninety, performance.now())
    else pauseTimer(view.timer, Date.now())
    view.paused = true
    view.selected = -1
    note(t('멈춰 두었어요. 이어서 하기를 누르세요.'))
  }
  render()
}

document.addEventListener('visibilitychange', () => {
  // 다른 탭을 보는 동안 시계가 흐르지 않게 멈춘다 (판도 가려진다)
  if (!document.hidden || view.paused) return
  if (is90() ? view.started && !view.finished : isRunning(view.timer)) togglePause()
})

/* ---------- 버튼 ---------- */

pauseBtn.addEventListener('click', togglePause)
newBtn.addEventListener('click', () => (is90() ? newRun90() : newPractice(pref.level)))
bindSoundButton(soundBtn, Sound)
coverBox.addEventListener('click', coverAction)

eraseBtn.addEventListener('click', eraseCell)
undoBtn.addEventListener('click', () => {
  if (playable() && canUndo(view.board) && undo(view.board)) render()
})
markBtn.addEventListener('click', () => {
  if (!playable()) return
  view.markMode = !view.markMode
  note(view.markMode ? t('X 표시 모드 - 숫자를 누르면 X 를 켜고 끕니다.') : t('숫자 넣기 모드'))
  render()
})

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
  // 덮개가 떠 있으면 엔터·스페이스로 시작/한 번 더 (덮개 단추에 초점이 있으면 단추가 받는다)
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

hall.show('90s')
if (is90()) newRun90()
else newPractice(pref.level)
// 광고는 처음부터 게임과 놀이 방법 사이에 둔다 (/js/ad.js)
mountAd()
