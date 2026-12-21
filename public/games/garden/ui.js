// 봄날 꽃밭 - 화면·입력 (규칙과 문제 만들기는 logic.js)
//
// 메인 모드는 90초: '눌러서 시작' → 1레벨 판부터 전체 90초 카운트다운(js/ninety.js).
// 판을 다 풀면 꽃마다 점수 + 완성 점수, 다음 레벨 판으로 저절로 넘어간다(시간 이월). 판은 고정 씨앗이라 모두에게 같고,
// 끝나면 garden '90s' 리그에 점수를 올린다. 여유모드는 시간이 35% 늘고 글로벌 순위 제외.
// 연습 모드는 순위 제외: 1~10레벨, 풀던 판과 푼 레벨이 이 브라우저에 남아 다음에 이어서 푼다.
// 기록과 설정은 이 브라우저(localStorage)에만 남는다. (명예의 전당에 이니셜을 남길 때만 서버로 보낸다 - /js/scores.js)
import { track, store } from '../../js/browser.js'
import { createSound, bindSoundButton, FANFARE, GO, TIME_UP } from '../../js/sound.js'
import { celebrate } from '../../js/celebrate.js'
import { mountAd } from '../../js/ad.js'
import { createHall } from '../../js/scores.js'
import { createShare } from '../../js/share.js'
import { createShell } from '../../js/shell.js'
import { popBadge, shakeEl } from '../../js/fx.js'
import { makeT, num } from '../../js/lang.js'
import * as dicts from './strings.js'
import { createTimer, startTimer, pauseTimer, timerMs, isRunning, formatTime } from '../../js/timer.js'
import { createNinety, startNinety, pauseNinety, remainingMs, mountNinetyBar } from '../../js/ninety.js'
import {
  MAX_LEVEL, clampLevel, sizeOf, generateAsync, createBoard,
  EMPTY, MARK, FLOWER, cycle, setCell, paintMarks, wipeMarks, undo, canUndo, clearAll,
  flowersOf, conflicts, blockedCells, regionsDone, checkDone,
  SCORE90, level90, createPuzzle90Async, createRun90, clearScore90, finishRun90,
} from './logic.js'

const BEST90_KEY = 'bomnal-garden-90-best-v1' // 90초 최고 점수
const PROG_KEY = 'bomnal-garden-progress-v1' // 연습: { cleared: [레벨], best: { 레벨: ms } }
const SAVE_KEY = 'bomnal-garden-save-v1' // 연습: 풀던 판 (이어서 풀기)
const PREF_KEY = 'bomnal-garden-pref-v1'
const SOUND_KEY = 'bomnal-garden-sound-v1'
const MODE_KEY = 'bomnal-garden-mode-v1' // '90s' | 'practice'
const CELEBRATE_MS = 2600
const CLEAR90_MS = 800 // 90초에서 판을 다 풀고 다음 판을 까는 사이 (시계는 계속 간다)
const NEXT_AFTER_MS = 5000 // 연습: 그 뒤 다음 레벨로 ('기록 공유'를 누르면 넘어가지 않는다)

const TUNES = {
  mark: [[520, 0.04, 0]],
  plant: [[784, 0.06, 0], [988, 0.08, 60]],
  clear: [[420, 0.05, 0]],
  bad: [[220, 0.09, 0]],
  bed: [[880, 0.05, 0], [1175, 0.08, 70]],
  go: GO,
  over: TIME_UP,
  fanfare: FANFARE,
}

const t = makeT(dicts)
const $ = (sel) => document.querySelector(sel)
const boardBox = $('#board')
const wrapBox = boardBox.parentElement
const levelBox = $('#levels')
const timerBox = $('#timer')
const leftBox = $('#left')
const noteBox = $('#note')
const pauseBtn = $('#pause')
const newBtn = $('#new')
const directBtn = $('#direct')
const autoBtn = $('#autox')
const undoBtn = $('#undo')
const clearBtn = $('#clear')
const soundBtn = $('#sound')
const confetti = $('#confetti')
const modeBtns = { '90s': $('#mode-90'), practice: $('#mode-practice') }
const ninetyBar = mountNinetyBar($('#ninety'))
const ninetyBox = $('#ninety')
const coverBox = $('#cover')
const coverGo = $('#cover-go')
const hallHere = $('#hall-here')

const Sound = createSound(SOUND_KEY, TUNES)
const hall = createHall('garden')
const share = createShare({ wrap: wrapBox, game: t('봄날 꽃밭'), path: '/games/garden/', onOpen: () => holdForShare() })
let mode = store.read(MODE_KEY, '90s') === 'practice' ? 'practice' : '90s'
const is90 = () => mode === '90s'
const shell = createShell({
  gameId: 'garden',
  onAccessibilityChange: (state) => {
    // 90초 도중에 여유모드를 켜면 남은 판 전체를 35% 늘리고 순위에서는 뺀다 (스도쿠와 같은 방식)
    if (!state.easyMode || !is90() || !view.started || view.finished || view.run90?.extended) return
    view.ninety.durationMs = Math.round(view.ninety.durationMs * 1.35)
    view.run90.easy = true
    view.run90.extended = true
  },
})

const pref = { level: 1, autoX: true, direct: false, ...store.read(PREF_KEY, {}) }
pref.level = clampLevel(pref.level)
const progress = { cleared: [], best: {}, ...store.read(PROG_KEY, {}) }
const logEvent = (name) => track(is90() ? `garden_90_${name}` : `garden_${name}`)

const view = {
  board: null,
  timer: createTimer(),
  ninety: createNinety(),
  run90: null,
  puzzle90: 0,
  finalScore: 0,
  lastWon: null, // 90초에서 마지막으로 푼 판 (공유 카드 그림)
  cursor: -1, // 자판으로 고른 칸
  busy: false,
  paused: false,
  nextTimer: 0,
  holdNext: false,
  waiting: false,
  started: false,
  finished: false,
  pendingAdvance: false,
  seq: 0,
}

/* ---------- 그림 ---------- */

// 다섯 잎 꽃 (봄날웍스가 그린 모양)
const FLOWER_SVG =
  '<svg class="fl" viewBox="-50 -50 100 100" aria-hidden="true">' +
  [0, 72, 144, 216, 288].map((a) => `<ellipse class="petal" cx="0" cy="-24" rx="15" ry="22" transform="rotate(${a})"/>`).join('') +
  '<circle class="core" r="13"/></svg>'
const X_SVG = '<svg class="x" viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
const DOT_SVG = '<svg class="dot" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="5" fill="currentColor"/></svg>'

/* ---------- 화단 색 고르기 ---------- */

// 화단 색 10가지 (밝은 화면 기준 - garden.css 의 --bed-0~9 와 같은 순서, 공유 카드에도 쓴다)
const BEDS = ['#f2a99a', '#b9dc8f', '#f5d76e', '#9fcbef', '#c9b3ec', '#f3b3cf', '#8fd6c4', '#e0c79b', '#f7bd7e', '#c6ccd6']
const rgb = (hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16))
const colorGap = (a, b) => {
  const [x, y] = [rgb(BEDS[a]), rgb(BEDS[b])]
  return Math.hypot(x[0] - y[0], (x[1] - y[1]) * 1.2, x[2] - y[2])
}
// 맞닿은 화단끼리 색이 가장 멀어지게 고른다 (화단 번호 → 색 번호)
function bedColors(n, regions) {
  const touch = Array.from({ length: n }, () => new Set())
  for (let i = 0; i < n * n; i++) {
    const r = Math.floor(i / n)
    const c = i % n
    if (c < n - 1 && regions[i + 1] !== regions[i]) {
      touch[regions[i]].add(regions[i + 1])
      touch[regions[i + 1]].add(regions[i])
    }
    if (r < n - 1 && regions[i + n] !== regions[i]) {
      touch[regions[i]].add(regions[i + n])
      touch[regions[i + n]].add(regions[i])
    }
  }
  const order = [...Array(n).keys()].sort((a, b) => touch[b].size - touch[a].size)
  const pick = new Array(n).fill(-1)
  const used = new Set()
  for (const reg of order) {
    let best = -1
    let bestGap = -1
    for (let k = 0; k < BEDS.length; k++) {
      if (used.has(k)) continue
      let gap = Infinity
      for (const o of touch[reg]) if (pick[o] >= 0) gap = Math.min(gap, colorGap(k, pick[o]))
      if (gap > bestGap) {
        bestGap = gap
        best = k
      }
    }
    pick[reg] = best
    used.add(best)
  }
  return pick
}

/* ---------- 판 칸 만들기 (판 크기가 바뀔 때마다) ---------- */

let cells = []
let shown = [] // 칸마다 지금 그린 모양 ('' | 'x' | 'dot' | 'fl') - 같으면 다시 그리지 않는다

function buildCells(board) {
  const n = board.n
  board.colors = bedColors(n, board.regions)
  boardBox.style.setProperty('--n', String(n))
  boardBox.replaceChildren()
  cells = []
  shown = []
  for (let i = 0; i < n * n; i++) {
    const r = Math.floor(i / n)
    const c = i % n
    const cell = document.createElement('button')
    cell.type = 'button'
    cell.dataset.i = String(i)
    cell.setAttribute('role', 'gridcell')
    cell.tabIndex = i === 0 ? 0 : -1
    let klass = 'gd-cell'
    if (c === n - 1) klass += ' last-col'
    else if (board.regions[i + 1] !== board.regions[i]) klass += ' wall-r'
    if (r === n - 1) klass += ' last-row'
    else if (board.regions[i + n] !== board.regions[i]) klass += ' wall-b'
    cell.className = klass
    cell.dataset.base = klass
    cell.style.setProperty('--bed', `var(--bed-${board.colors[board.regions[i]]})`)
    boardBox.appendChild(cell)
    cells.push(cell)
    shown.push(null)
  }
}

/* ---------- 누르기·끌기 (휴대폰 손가락 그대로) ---------- */

// 누른 칸에서 손을 떼면 한 번 누르기, 누른 채 다른 칸으로 끌면 지나간 칸을 칠하기(빈칸→X, 첫 칸이 X 였으면 X→빈칸)
const drag = { id: null, start: -1, last: -1, moved: false, paint: MARK, seen: null }

const cellAt = (x, y) => {
  const el = document.elementFromPoint(x, y)?.closest?.('.gd-cell')
  return el && boardBox.contains(el) ? Number(el.dataset.i) : -1
}

boardBox.addEventListener('pointerdown', (e) => {
  if (!playable() || drag.id !== null) return
  if (e.pointerType === 'mouse' && e.button !== 0) return
  const i = cellAt(e.clientX, e.clientY)
  if (i < 0) return
  e.preventDefault()
  drag.id = e.pointerId
  drag.start = i
  drag.last = i
  drag.x0 = e.clientX
  drag.y0 = e.clientY
  drag.moved = false
  drag.paint = view.board.cells[i] === MARK ? EMPTY : MARK
  drag.seen = new Set([i])
  boardBox.setPointerCapture?.(e.pointerId)
})

boardBox.addEventListener('pointermove', (e) => {
  if (e.pointerId !== drag.id || !playable()) return
  // 누르다 살짝 흔들린 것은 끌기가 아니다 (작은 칸 경계를 넘어도 한 번 누르기로 둔다)
  if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 10) return
  const i = cellAt(e.clientX, e.clientY)
  if (i < 0 || i === drag.last) return
  // 손가락이 빨리 지나가면 칸을 건너뛴다 - 지난 칸에서 이 칸까지 곧게 이어 칠한다
  const list = lineCells(drag.last, i).filter((k) => !drag.seen.has(k))
  drag.last = i
  if (!drag.moved) {
    drag.moved = true
    list.unshift(drag.start) // 끌기를 시작한 칸도 칠한다
  }
  for (const k of list) drag.seen.add(k)
  const changed = drag.paint === MARK ? paintMarks(view.board, list) : wipeMarks(view.board, list)
  if (changed) {
    // 한 번 끈 줄은 되돌리기 한 번에 돌아가게 합친다
    mergeDragHistory()
    Sound.play('mark')
    afterChange(false)
  }
})

// 칸 a 다음부터 칸 b 까지 곧은 줄 위의 칸들
function lineCells(a, b) {
  const n = view.board.n
  const [r0, c0, r1, c1] = [Math.floor(a / n), a % n, Math.floor(b / n), b % n]
  const steps = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0))
  const out = []
  for (let s = 1; s <= steps; s++) out.push(Math.round(r0 + ((r1 - r0) * s) / steps) * n + Math.round(c0 + ((c1 - c0) * s) / steps))
  return out
}

let dragHistoryAt = -1
function mergeDragHistory() {
  const h = view.board.history
  if (dragHistoryAt >= 0 && dragHistoryAt === h.length - 2) {
    const last = h.pop()
    h[h.length - 1].push(...last)
  } else dragHistoryAt = h.length - 1
}

function endDrag(e) {
  if (e.pointerId !== drag.id) return
  const tap = !drag.moved && drag.start >= 0
  const i = drag.start
  drag.id = null
  drag.start = -1
  drag.last = -1
  drag.seen = null
  dragHistoryAt = -1
  if (tap && e.type === 'pointerup') press(i)
}
boardBox.addEventListener('pointerup', endDrag)
boardBox.addEventListener('pointercancel', endDrag)
// 자판(엔터·스페이스)으로 단추를 누를 때는 click 만 온다 - 손가락·마우스 누르기는 pointerup 이 맡는다
boardBox.addEventListener('click', (e) => {
  if (e.detail !== 0) return
  const el = e.target.closest?.('.gd-cell')
  if (el) press(Number(el.dataset.i))
})
boardBox.addEventListener('contextmenu', (e) => e.preventDefault())

// 한 번 누르기: 빈칸 → X → 꽃 → 빈칸 ('꽃 바로'를 켜면 빈칸 → 꽃 → 빈칸, X 는 끌어서)
function press(i) {
  if (!playable()) return
  view.cursor = i
  const board = view.board
  let next
  if (pref.direct) {
    next = board.cells[i] === FLOWER ? EMPTY : FLOWER
    setCell(board, i, next)
  } else next = cycle(board, i)
  if (next === FLOWER) planted(i)
  else Sound.play(next === MARK ? 'mark' : 'clear')
  afterChange(true)
}

function plantAt(i, value) {
  if (!playable()) return
  view.cursor = i
  if (!setCell(view.board, i, value)) return
  if (value === FLOWER) planted(i)
  else Sound.play(value === MARK ? 'mark' : 'clear')
  afterChange(true)
}

// 꽃을 심었다: 규칙을 어기면 낮은 소리, 화단을 채우면 반짝 소리
function planted(i) {
  const board = view.board
  if (conflicts(board).has(i)) {
    Sound.play('bad')
    if (Sound.on) navigator.vibrate?.(30)
  } else Sound.play('plant')
}

function afterChange(fromPress) {
  const board = view.board
  if (!is90()) {
    startTimer(view.timer, Date.now())
    saveProgress()
  }
  if (flowersOf(board).length === board.n) {
    if (checkDone(board)) {
      render()
      if (is90()) clear90()
      else finishPractice()
      return
    }
    if (fromPress) {
      shakeEl(boardBox)
      note(t('꽃은 다 심었지만 규칙에 어긋난 꽃이 있어요. 빨간 꽃을 다시 보세요.'))
    }
  } else if (fromPress) note(hintLine())
  render()
}

/* ---------- 판 깔기 ---------- */

function deal(made, marks = null) {
  view.board = createBoard({ ...made, marks })
  view.cursor = -1
  view.paused = false
  view.holdNext = false
  buildCells(view.board)
  boardBox.classList.remove('won')
  render()
}

function lockButtons(locked) {
  for (const btn of levelButtons) btn.disabled = locked
  newBtn.disabled = locked
  for (const btn of Object.values(modeBtns)) btn.disabled = locked
  coverGo.disabled = locked
}

const hintLine = () => {
  const board = view.board
  const n = board?.n ?? sizeOf(is90() ? level90(view.puzzle90) : pref.level)
  if (is90()) return t('{n}레벨 {s}×{s} - 화단·줄마다 꽃 한 송이', { n: level90(view.puzzle90), s: n })
  const best = progress.best[pref.level]
  return best
    ? t('{n}레벨 {s}×{s} · 최고 기록 {time}', { n: pref.level, s: n, time: formatTime(best) })
    : t('{n}레벨 {s}×{s} - 화단·줄마다 꽃 한 송이', { n: pref.level, s: n })
}

/* ---------- 연습 ---------- */

const levelButtons = []
levelBox.style.setProperty('--levels', String(MAX_LEVEL))
for (let lv = 1; lv <= MAX_LEVEL; lv++) {
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'lv'
  btn.textContent = String(lv)
  btn.addEventListener('click', () => newPractice(lv))
  levelBox.appendChild(btn)
  levelButtons.push(btn)
}

function saveProgress() {
  const board = view.board
  if (!board || is90()) return
  if (board.done) {
    store.write(SAVE_KEY, null)
    return
  }
  store.write(SAVE_KEY, {
    level: board.level,
    n: board.n,
    regions: board.regions,
    solution: board.solution,
    cells: Array.from(board.cells),
    ms: Math.round(timerMs(view.timer, Date.now())),
  })
}

// 연습 판 하나를 새로 낸다
async function newPractice(lv) {
  if (view.busy) return
  clearTimeout(view.nextTimer)
  const seq = ++view.seq
  view.busy = true
  pref.level = clampLevel(lv)
  store.write(PREF_KEY, pref)
  store.write(SAVE_KEY, null)
  view.timer = createTimer()
  view.waiting = false
  view.started = false
  view.finished = false
  view.pendingAdvance = false
  share.hide()
  coverBox.hidden = true
  note(t('{n}레벨 판을 만드는 중…', { n: pref.level }))
  lockButtons(true)
  render()

  const made = await generateAsync(pref.level)
  if (seq !== view.seq) return
  view.busy = false
  lockButtons(false)
  logEvent('start')
  deal(made)
  saveProgress()
  note(hintLine())
}

// 풀던 연습 판이 있으면 그대로 이어서, 없으면 고른 레벨 새 판
function openPractice() {
  const saved = store.read(SAVE_KEY, null)
  const ok =
    saved &&
    Number.isInteger(saved.n) && saved.n >= 4 && saved.n <= 12 &&
    Array.isArray(saved.regions) && saved.regions.length === saved.n * saved.n &&
    Array.isArray(saved.solution) && saved.solution.length === saved.n &&
    Array.isArray(saved.cells) && saved.cells.length === saved.n * saved.n
  if (!ok) return newPractice(pref.level)
  clearTimeout(view.nextTimer)
  ++view.seq
  view.busy = false
  view.waiting = false
  view.started = false
  view.finished = false
  share.hide()
  coverBox.hidden = true
  pref.level = clampLevel(saved.level)
  view.timer = createTimer()
  view.timer.base = Math.max(0, Number(saved.ms) || 0)
  lockButtons(false)
  deal({ level: pref.level, n: saved.n, regions: saved.regions, solution: saved.solution }, saved.cells)
  note(t('지난번에 풀던 {n}레벨 판을 이어서 풉니다', { n: pref.level }))
}

function finishPractice() {
  const board = view.board
  pauseTimer(view.timer, Date.now())
  const ms = timerMs(view.timer, Date.now())
  const lv = pref.level
  const best = progress.best[lv]
  const isBest = !best || ms < best
  if (isBest) progress.best[lv] = ms
  if (!progress.cleared.includes(lv)) progress.cleared.push(lv)
  store.write(PROG_KEY, progress)
  store.write(SAVE_KEY, null)
  boardBox.classList.add('won')
  const nextLv = Math.min(MAX_LEVEL, lv + 1)
  const done = t('{n}레벨 완성! {time}', { n: lv, time: formatTime(ms) })
  const vs = isBest ? `${done} - ${t('최고 기록이에요')}` : `${done} · ${t('최고 기록 {time}', { time: formatTime(best) })}`
  note(`${vs} · ${nextLv > lv ? t('곧 {n}레벨로 넘어갑니다', { n: nextLv }) : t('곧 새 판으로 넘어갑니다')}`)
  logEvent('clear')
  Sound.play('fanfare')
  celebrate(confetti, { duration: CELEBRATE_MS })
  share.show({
    mode: 'practice',
    headline: t('{n}레벨 {time}', { n: lv, time: formatTime(ms) }),
    detail: t('{s}×{s} 꽃밭 완성', { s: board.n }) + (isBest ? ` · ${t('최고 기록')}` : ''),
    shot: () => gardenShot(board),
  })
  render()
  view.nextTimer = setTimeout(() => {
    if (view.board === board && !view.holdNext && !is90()) newPractice(nextLv)
  }, NEXT_AFTER_MS)
}

function holdForShare() {
  if (is90()) return
  view.holdNext = true
  clearTimeout(view.nextTimer)
  note(t('공유를 마치면 새 판을 누르세요'))
}

/* ---------- 90초 한 판 ---------- */

// 90초 판은 씨앗이 고정이라 한 번 만들면 계속 같다 - 만들어 둔 것을 다시 쓰고, 다음 판은 푸는 동안 미리 만든다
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

async function newRun90() {
  clearTimeout(view.nextTimer)
  const seq = ++view.seq
  view.busy = true
  view.puzzle90 = 0
  view.run90 = { ...createRun90(), easy: false, extended: false }
  view.ninety = createNinety()
  view.finalScore = 0
  view.lastWon = null
  view.paused = false
  view.started = false
  view.waiting = true
  view.finished = false
  view.pendingAdvance = false
  share.hide()
  note(t('{n}레벨 판을 만드는 중…', { n: level90(0) }))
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
  if (document.hidden) togglePause()
  render()
  prefetch90(2)
}

function showCover(kind) {
  coverBox.dataset.kind = kind
  if (kind === 'start') {
    const best = store.read(BEST90_KEY, 0)
    $('#cover-title').textContent = t('90초 게임')
    $('#cover-sub').textContent = best
      ? `${t('90초 동안 꽃밭을 채워 점수를 모으세요')} · ${t('최고 {n}점', { n: num(best) })}`
      : t('90초 동안 꽃밭을 채워 점수를 모으세요')
    coverGo.textContent = t('눌러서 시작')
    if (!view.busy) note(t('90초 게임 - 누르면 시계가 돕니다'))
  } else {
    $('#cover-title').textContent = t('90초 끝!')
    $('#cover-sub').textContent = t('{score}점 · 완성 {m}판', { score: num(view.finalScore), m: view.run90.cleared })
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

function finish90() {
  if (!view.run90 || view.finished) return
  view.finished = true
  view.pendingAdvance = false
  clearTimeout(view.nextTimer)
  pauseNinety(view.ninety, performance.now())
  view.finalScore = finishRun90(view.run90, view.board)
  logEvent('finish')
  Sound.play('over')
  if (Sound.on) navigator.vibrate?.([60, 40, 60])
  if (view.finalScore > 0) celebrate(confetti, { duration: 1200 })
  const best = store.read(BEST90_KEY, 0)
  const isBest = view.finalScore > best
  if (isBest) store.write(BEST90_KEY, view.finalScore)
  note(
    t('90초 끝! {score}점, 완성 {m}판. 화면을 누르면 한 번 더', { score: num(view.finalScore), m: view.run90.cleared }) +
      (isBest ? ` - ${t('최고 기록')}` : ''),
  )
  const shotBoard = view.lastWon ?? view.board
  share.show({
    mode: '90s',
    headline: t('{n}점', { n: num(view.finalScore) }),
    detail: t('완성 {m}판 · 꽃 {n}송이', { m: view.run90.cleared, n: view.run90.flowers }),
    shot: () => gardenShot(shotBoard),
  })
  if (view.finalScore >= SCORE90.flower) {
    if (view.run90.easy && !shell.isEasy()) {
      shell.saveLocalRank('90s', { score: view.finalScore, display: t('{n}점', { n: num(view.finalScore) }), label: t('여유모드') })
    } else hall.offer('90s', view.finalScore)
  }
  showCover('over')
}

function clear90() {
  const board = view.board
  const gain = clearScore90(view.run90, board)
  view.lastWon = board
  logEvent('clear')
  Sound.play('bed')
  boardBox.classList.add('won')
  celebrate(confetti, { duration: 900 })
  popBadge(wrapBox, t('꽃밭 완성! +{n}점', { n: num(gain) }), { tone: 'sage' })
  note(t('{n}레벨 완성! +{bonus}점', { n: level90(view.puzzle90), bonus: num(gain) }))
  view.nextTimer = setTimeout(advance90, CLEAR90_MS)
}

async function advance90() {
  if (view.finished || !is90()) return
  if (view.paused) {
    view.pendingAdvance = true
    return
  }
  view.pendingAdvance = false
  const seq = view.seq
  view.busy = true
  view.puzzle90 += 1
  const made = await puzzle90At(view.puzzle90)
  if (seq !== view.seq) return
  view.busy = false
  if (view.finished || !is90()) return
  deal(made)
  note(hintLine())
  prefetch90(view.puzzle90 + 1)
}

/* ---------- 공유 카드에 넣을 판 (늘 밝은 크림 바탕) ---------- */

function gardenShot(board) {
  const n = board.n
  const S = Math.floor(540 / n)
  const pad = 8
  const cv = document.createElement('canvas')
  cv.width = cv.height = S * n + pad * 2
  const ctx = cv.getContext('2d')
  ctx.fillStyle = '#FAF3E3'
  ctx.fillRect(0, 0, cv.width, cv.height)
  for (let i = 0; i < n * n; i++) {
    const x = pad + (i % n) * S
    const y = pad + Math.floor(i / n) * S
    ctx.fillStyle = BEDS[(board.colors ?? bedColors(n, board.regions))[board.regions[i]]]
    ctx.fillRect(x, y, S, S)
  }
  ctx.strokeStyle = 'rgba(47,74,60,0.2)'
  ctx.lineWidth = 1
  for (let k = 1; k < n; k++) {
    ctx.beginPath()
    ctx.moveTo(pad + k * S, pad)
    ctx.lineTo(pad + k * S, pad + S * n)
    ctx.moveTo(pad, pad + k * S)
    ctx.lineTo(pad + S * n, pad + k * S)
    ctx.stroke()
  }
  ctx.strokeStyle = '#2F4A3C'
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  for (let i = 0; i < n * n; i++) {
    const r = Math.floor(i / n)
    const c = i % n
    const x = pad + c * S
    const y = pad + r * S
    if (c < n - 1 && board.regions[i + 1] !== board.regions[i]) {
      ctx.beginPath()
      ctx.moveTo(x + S, y)
      ctx.lineTo(x + S, y + S)
      ctx.stroke()
    }
    if (r < n - 1 && board.regions[i + n] !== board.regions[i]) {
      ctx.beginPath()
      ctx.moveTo(x, y + S)
      ctx.lineTo(x + S, y + S)
      ctx.stroke()
    }
  }
  ctx.strokeRect(pad, pad, S * n, S * n)
  for (const i of flowersOf(board)) {
    const cx = pad + (i % n) * S + S / 2
    const cy = pad + Math.floor(i / n) * S + S / 2
    const k = S / 100 * 0.78
    ctx.fillStyle = '#fffaf0'
    ctx.strokeStyle = '#8a3b25'
    ctx.lineWidth = Math.max(1.5, 4 * k)
    for (let a = 0; a < 5; a++) {
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate((a * 72 * Math.PI) / 180)
      ctx.beginPath()
      ctx.ellipse(0, -24 * k, 15 * k, 22 * k, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.restore()
    }
    ctx.fillStyle = '#f0b429'
    ctx.beginPath()
    ctx.arc(cx, cy, 13 * k, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  }
  return cv
}

/* ---------- 그리기 ---------- */

const playable = () =>
  view.board && !view.board.done && !view.paused && !view.busy && (!is90() || (view.started && !view.finished && !view.waiting))

function render() {
  const board = view.board
  boardBox.classList.toggle('paused', view.paused || (is90() && (view.waiting || view.finished)))
  showMode()
  if (!board) return

  const bad = conflicts(board)
  const blocked = pref.autoX && !board.done ? blockedCells(board) : new Set()
  const n = board.n
  for (let i = 0; i < n * n; i++) {
    const cell = cells[i]
    const v = board.cells[i]
    const look = v === FLOWER ? 'fl' : v === MARK ? 'x' : blocked.has(i) ? 'dot' : ''
    if (shown[i] !== look) {
      cell.innerHTML = look === 'fl' ? FLOWER_SVG : look === 'x' ? X_SVG : look === 'dot' ? DOT_SVG : ''
      shown[i] = look
    }
    let klass = cell.dataset.base
    if (v === FLOWER && bad.has(i)) klass += ' bad'
    if (i === view.cursor && kbdUsed) klass += ' sel'
    if (cell.className !== klass) cell.className = klass
    const what = v === FLOWER ? t('꽃') : v === MARK ? t('X 표시') : t('빈칸')
    const label = t('{r}행 {c}열 {v}', { r: Math.floor(i / n) + 1, c: (i % n) + 1, v: what })
    if (cell.getAttribute('aria-label') !== label) cell.setAttribute('aria-label', label)
  }

  const planted = flowersOf(board).length
  const beds = regionsDone(board).filter(Boolean).length
  leftBox.textContent = board.done
    ? t('완성')
    : is90()
      ? t('{n}레벨 · 꽃 {m}/{s}', { n: level90(view.puzzle90), m: planted, s: n })
      : t('꽃 {m}/{s}', { m: planted, s: n })
  leftBox.title = t('꽃이 한 송이 있는 화단 {m}/{s}', { m: beds, s: n })

  for (let lv = 1; lv <= MAX_LEVEL; lv++) {
    const btn = levelButtons[lv - 1]
    btn.classList.toggle('on', lv === pref.level)
    btn.classList.toggle('cleared', progress.cleared.includes(lv))
    const label = t('{n}레벨 {s}×{s}', { n: lv, s: sizeOf(lv) }) + (progress.cleared.includes(lv) ? ` (${t('완성')})` : '')
    if (btn.getAttribute('aria-label') !== label) btn.setAttribute('aria-label', label)
  }
  directBtn.setAttribute('aria-pressed', String(pref.direct))
  autoBtn.setAttribute('aria-pressed', String(pref.autoX))
  undoBtn.disabled = !playable() || !canUndo(board)
  clearBtn.disabled = !playable() || !board.cells.some((v) => v !== EMPTY)
  pauseBtn.textContent = view.paused ? t('이어서 하기') : t('잠깐 멈춤')
  pauseBtn.disabled = is90() ? !view.started || view.finished || view.waiting : (!isRunning(view.timer) && !view.paused) || board.done
  newBtn.textContent = is90() ? t('다시') : t('새 판')
}

const note = (text) => {
  noteBox.textContent = text
}

/* ---------- 모드 ---------- */

function showMode() {
  for (const [m, btn] of Object.entries(modeBtns)) btn.setAttribute('aria-pressed', String(m === mode))
  ninetyBox.hidden = !is90()
  timerBox.hidden = is90()
  levelBox.hidden = is90()
  hallHere.hidden = false
}

function setMode(next) {
  if (next === mode || view.busy) return
  if (!is90()) saveProgress()
  mode = next
  store.write(MODE_KEY, mode)
  hall.show('90s')
  if (is90()) newRun90()
  else openPractice()
}
modeBtns['90s'].addEventListener('click', () => setMode('90s'))
modeBtns.practice.addEventListener('click', () => setMode('practice'))

/* ---------- 시계 ---------- */

function clockTick() {
  if (is90()) {
    const now = performance.now()
    const shownScore = view.finished ? view.finalScore : Math.max(0, view.run90?.score ?? 0)
    ninetyBar.update(view.ninety, now, t('{n}점', { n: num(shownScore) }))
    if (view.started && !view.finished && !view.paused && remainingMs(view.ninety, now) <= 0) finish90()
    return
  }
  const txt = formatTime(timerMs(view.timer, Date.now()))
  if (timerBox.textContent !== txt) timerBox.textContent = txt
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
    else {
      pauseTimer(view.timer, Date.now())
      saveProgress()
    }
    view.paused = true
    note(t('멈춰 두었어요. 이어서 하기를 누르세요.'))
  }
  render()
}

document.addEventListener('visibilitychange', () => {
  if (!is90() && document.hidden) saveProgress()
  if (!document.hidden || view.paused) return
  if (is90() ? view.started && !view.finished : isRunning(view.timer)) togglePause()
})
window.addEventListener('pagehide', () => {
  if (!is90()) saveProgress()
})

/* ---------- 단추 ---------- */

pauseBtn.addEventListener('click', togglePause)
newBtn.addEventListener('click', () => (is90() ? newRun90() : newPractice(pref.level)))
bindSoundButton(soundBtn, Sound)
coverBox.addEventListener('click', coverAction)

undoBtn.addEventListener('click', () => {
  if (playable() && undo(view.board)) {
    Sound.play('clear')
    afterChange(false)
  }
})
clearBtn.addEventListener('click', () => {
  if (playable() && clearAll(view.board)) {
    Sound.play('clear')
    note(t('판을 비웠어요. 되돌리기로 돌아갈 수 있습니다.'))
    afterChange(false)
  }
})
directBtn.addEventListener('click', () => {
  pref.direct = !pref.direct
  store.write(PREF_KEY, pref)
  note(pref.direct ? t('꽃 바로 - 한 번 누르면 꽃, X 는 끌어서 칠합니다') : t('한 번 누르면 X, 두 번 누르면 꽃'))
  render()
})
autoBtn.addEventListener('click', () => {
  pref.autoX = !pref.autoX
  store.write(PREF_KEY, pref)
  render()
})

/* ---------- 자판 ---------- */

let kbdUsed = false
window.addEventListener('keydown', (e) => {
  if (!view.board) return
  if (e.ctrlKey && e.code === 'KeyZ') {
    undoBtn.click()
    return
  }
  if (e.ctrlKey || e.altKey || e.metaKey) return
  if (e.target.closest?.('input, textarea, select, dialog')) return
  if (!coverBox.hidden && (e.code === 'Enter' || e.code === 'Space') && !e.target.closest?.('button')) {
    e.preventDefault()
    coverAction()
    return
  }
  const n = view.board.n
  const moves = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }
  if (e.code in moves) {
    e.preventDefault()
    if (!playable()) return
    kbdUsed = true
    if (view.cursor < 0) view.cursor = 0
    else {
      const r = Math.min(n - 1, Math.max(0, Math.floor(view.cursor / n) + moves[e.code][0]))
      const c = Math.min(n - 1, Math.max(0, (view.cursor % n) + moves[e.code][1]))
      view.cursor = r * n + c
    }
    cells[view.cursor]?.focus({ preventScroll: true })
    render()
    return
  }
  const onCell = e.target.closest?.('.gd-cell')
  const here = onCell ? Number(onCell.dataset.i) : view.cursor
  if (here >= 0 && (e.code === 'KeyF' || e.code === 'KeyX' || e.code === 'Backspace' || e.code === 'Delete' || e.code === 'Digit0')) {
    e.preventDefault()
    kbdUsed = true
    const value = e.code === 'KeyF' ? FLOWER : e.code === 'KeyX' ? MARK : EMPTY
    plantAt(here, view.board.cells[here] === value && value !== EMPTY ? EMPTY : value)
    return
  }
  if (e.code === 'KeyM') soundBtn.click()
  if (e.code === 'KeyP') togglePause()
  if (e.code === 'KeyN') newBtn.click()
})

/* ---------- 시작 ---------- */

hall.show('90s')
if (is90()) newRun90()
else openPractice()
mountAd()
