// 봄날 선반 정리 - 화면·입력·소리 (규칙은 logic.js)
//
// 지금 단계와 하던 판, 최고 기록은 이 브라우저(localStorage)에만 남는다.
import { track, store } from '../../js/browser.js'
import { createSound, bindSoundButton, FANFARE, GO, TIME_UP } from '../../js/sound.js'
import { celebrate, calm } from '../../js/celebrate.js'
import { mountAd } from '../../js/ad.js'
import { createShare } from '../../js/share.js'
import { createHall } from '../../js/scores.js'
import { createRun } from '../../js/progress.js'
import { makeT } from '../../js/lang.js'
import * as dicts from './strings.js'
import { createTimer, startTimer, pauseTimer, timerMs } from '../../js/timer.js'
import {
  SLOTS, MAX_LEVEL, levelSpec, createGame, restart, move, undo, addShelf, useHint, hasMove,
  snapshot, freshSnapshot, restore, prepare, timeLimit, bonusSeconds, expire,
} from './logic.js'

// 보통·전문가(시간 제한) 모드는 단계를 따로 이어 간다. 판은 같다
const SAVE_KEYS = { normal: 'bomnal-shelf-save-v1', expert: 'bomnal-shelf-expert-v1' }
// 모드별로 깬 가장 높은 단계 - 1단계부터 다시 해도 남는다
const BEST_KEYS = { normal: 'bomnal-shelf-best-v1', expert: 'bomnal-shelf-expert-best-v1' }
const MODE_KEY = 'bomnal-shelf-mode-v1'
const SOUND_KEY = 'bomnal-shelf-sound-v1'
const END_MS = 900 // 통과하고 이만큼 지나면 통과 화면이 뜨고, 그때부터 눌러서 넘어간다
const AGAIN_MS = 2500 // 하던 판에서 '다시'를 한 번 누르면 이만큼 기다리며 한 번 더 누르길 받는다
const HINT_MS = 2600 // 힌트 칸이 빛나는 시간
const FLY_MS = 200 // 물건이 날아가는 시간
const POP_MS = 300 // 셋이 모여 사라지는 시간
const SLIDE_MS = 260 // 뒷줄이 앞으로 나오는 시간
const LIFT_MS = 110
const SHAKE_MS = 320
const DRAG_PX = 8 // 이만큼 움직이면 끌기로 본다 (논리 좌표)

// 화면 배치 (논리 좌표 - 캔버스 360×468. 실제 크기는 CSS 가 정한다)
const W = 360
const H = 468
const PAD = 12
const GAP_X = 10
const GAP_Y = 14
const TOP = 16
const BOTTOM = 44 // 아래 알약 글자 자리

const FONT = 'Pretendard, "Malgun Gothic", sans-serif'
const LIGHT = { wood: '#e8d8bf', woodEdge: '#c9ad86', plank: '#b98d5e', back: '#f4ead9', ink: '#3a322c', soft: '#6b5f55', shade: 'rgba(247, 244, 237, 0.92)', gold: '#a8781e', glow: 'rgba(168, 120, 30, 0.5)', line: '#cfc2ad', hidden: '#cbbfae', hiddenInk: '#7d7064', slot: 'rgba(120, 90, 60, 0.12)' }
const DARK = { wood: '#3b322a', woodEdge: '#5a4b3d', plank: '#8a6a48', back: '#2e2721', ink: '#ede6da', soft: '#b5a99a', shade: 'rgba(30, 26, 22, 0.92)', gold: '#e0b35a', glow: 'rgba(224, 179, 90, 0.55)', line: '#4a4038', hidden: '#4f453c', hiddenInk: '#b5a99a', slot: 'rgba(255, 240, 220, 0.08)' }
const darkQuery = window.matchMedia?.('(prefers-color-scheme: dark)')
let LOOK = darkQuery?.matches ? DARK : LIGHT

const TUNES = {
  pick: [[523, 0.04, 0]],
  put: [[440, 0.04, 0], [587, 0.05, 50]],
  bad: [[160, 0.09, 0], [120, 0.1, 70]],
  done: [[784, 0.07, 0], [988, 0.07, 70], [1319, 0.12, 140]],
  undo: [[523, 0.05, 0], [392, 0.07, 60]],
  add: [[392, 0.06, 0], [523, 0.09, 70]],
  hint: [[784, 0.05, 0], [1047, 0.08, 80]],
  go: GO,
  over: TIME_UP,
  clear: FANFARE,
}

// 물건 이름 (화면 읽기 프로그램용). 그림은 drawItem 이 그린다
const NAMES = ['사과', '레몬', '찻잔', '화분', '별사탕', '하트', '우유병', '양초', '도토리', '물방울', '단추', '잎']

const t = makeT(dicts)
const $ = (sel) => document.querySelector(sel)
const canvas = $('#board')
let ctx = canvas.getContext('2d') // 공유 카드에 넣을 판을 따로 그릴 때 잠깐 바꿔 낀다 (boardShot)
const confetti = $('#confetti')
const levelBox = $('#level')
const movesBox = $('#moves')
const againBtn = $('#again')
const soundBtn = $('#sound')
const undoBtn = $('#undo')
const addBtn = $('#add')
const hintBtn = $('#hint')
const statusBox = $('#status')
const askBox = $('#ask')
const askContinue = $('#ask-continue')
const askRestart = $('#ask-restart')
const modeBtns = { normal: $('#mode-normal'), expert: $('#mode-expert') }
const clockBox = $('#clock')

const Sound = createSound(SOUND_KEY, TUNES)
const share = createShare({ wrap: canvas.parentElement, game: t('봄날 선반 정리'), path: '/games/shelf/' })
// 명예의 전당: 보통 리그(all)·전문가 리그(expert). 1단계부터 이어 온 통과 단계, 같으면 걸린 시간 (/js/progress.js)
const hall = createHall('shelf')
const LEAGUE = { normal: 'all', expert: 'expert' }
const runs = { normal: createRun('bomnal-shelf-run-v1'), expert: createRun('bomnal-shelf-expert-run-v1') }
let mode = store.read(MODE_KEY, 'normal') === 'expert' ? 'expert' : 'normal'
const modeTag = () => (mode === 'expert' ? `${t('전문가')} ` : '')
// 방문 통계 이벤트 - 전문가 모드는 이름에 expert 를 넣는다 (shelf_start / shelf_expert_start …)
const logEvent = (name) => track(mode === 'expert' ? `shelf_expert_${name}` : `shelf_${name}`)

// 저장한 판이 맞지 않으면(판 만드는 법이 바뀐 경우 등) 그 단계를 새로 연다.
// 전문가 모드는 save() 가 단계만 남기므로 되살려도 그 단계의 처음이다
function load(m) {
  const saved = store.read(SAVE_KEYS[m], null)
  return restore(saved) ?? createGame(saved?.level ?? 1)
}
// 주소에 ?level=20 처럼 붙이면 그 단계부터 새로 시작한다 (해 보기·공유용). 한 번 쓰면 주소에서 level 만 지운다
const params = new URLSearchParams(location.search)
const asked = Number(params.get('level'))
const jumped = Number.isInteger(asked) && asked >= 1 && asked <= MAX_LEVEL // 그러면 '이어서 할까요?'를 묻지 않는다
if (params.has('level')) {
  params.delete('level')
  const rest = params.toString()
  history.replaceState(null, '', location.pathname + (rest ? `?${rest}` : '') + location.hash)
}
// 저장된 단계보다 낮은 단계 링크는 '체험' - 저장된 단계를 넘어설 때까지 저장하지 않는다 (하던 단계를 지우지 않게)
const savedLevel = store.read(SAVE_KEYS[mode], null)?.level ?? 1
let trial = jumped && savedLevel > asked
let game = jumped ? createGame(asked) : load(mode)

// 전문가 모드 시계: 판을 처음 보여 줄 때는 '눌러서 시작'으로 판을 가리고, 누른 때부터 잰다 (탭을 가리면 멈춘다)
const timed = () => mode === 'expert'
let started = !timed()
let clock = createTimer()
let bonusMs = 0 // 이 판에서 묶음을 치우며 더 받은 시간
let bonusCount = 0 // 시간을 더 받은 묶음 수 - 되돌렸다 다시 치워도 그 수까지만
let shownClock = ''

let rects = [] // 선반마다 { x, y, w, h, size } - 선반 수가 바뀌면 다시 잰다
let cols = 2
let sel = null // 든 물건 { shelf, slot }
let selAt = 0
let drag = null // 끌기 { x, y, sx, sy, moved }
let cursor = null // 자판으로 고른 칸 { shelf, slot }
let flies = [] // 날아가는 물건 { item, x0, y0, shelf, slot, t0 }
let pops = new Map() // 선반 → { item, slots: 원래 둘 자리, last: 날아온 자리, t0: 날아와 닿은 때 }
let slides = new Map() // 선반 → 뒷줄이 앞으로 나오기 시작한 때
let shakes = new Map() // 선반 → 흔들기 시작 시각
let fx = [] // 지나가는 글자 { kind: 'text'|'banner', … }
let hintAt = null // { from, slot, to, toSlot, t0 }
let stuck = false // 옮길 곳이 하나도 없다
let endAt = 0
let againUntil = 0
let dirty = true
let wasMoving = false

/* ---------- 배치 ---------- */

// 선반이 4개까지는 두 줄로 둘씩, 그보다 많으면 셋씩
function layout() {
  const n = game.shelves.length
  cols = n <= 4 ? 2 : 3
  const rows = Math.ceil(n / cols)
  const w = (W - PAD * 2 - GAP_X * (cols - 1)) / cols
  const h = Math.min(cols === 2 ? 150 : 104, (H - TOP - BOTTOM - GAP_Y * (rows - 1)) / rows)
  const total = rows * h + (rows - 1) * GAP_Y
  const top = TOP + (H - TOP - BOTTOM - total) / 2
  const size = Math.min((w / SLOTS) * 0.82, h * 0.44) // 물건 그림 크기
  rects = []
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / cols)
    const inRow = Math.min(cols, n - row * cols)
    const left = (W - (inRow * w + (inRow - 1) * GAP_X)) / 2
    rects.push({ x: left + (i % cols) * (w + GAP_X), y: top + row * (h + GAP_Y), w, h, size })
  }
  dirty = true
}

// 선반 앞줄 칸의 가운데 (물건 그림의 가운데)
function slotCenter(i, k) {
  const r = rects[i]
  const plank = r.h * 0.14
  return [r.x + (r.w * (k + 0.5)) / SLOTS, r.y + r.h - plank - r.size * 0.55]
}

// 누른 자리의 선반과 칸. 선반 둘레를 조금 넉넉히 받는다
function cellAt(x, y) {
  for (let i = 0; i < rects.length; i++) {
    const r = rects[i]
    if (x < r.x - GAP_X / 2 || x > r.x + r.w + GAP_X / 2 || y < r.y - GAP_Y / 2 || y > r.y + r.h + GAP_Y / 2) continue
    const slot = Math.max(0, Math.min(SLOTS - 1, Math.floor(((x - r.x) / r.w) * SLOTS)))
    return { shelf: i, slot }
  }
  return null
}

function toLogical(e) {
  const box = canvas.getBoundingClientRect()
  return [((e.clientX - box.left) / box.width) * W, ((e.clientY - box.top) / box.height) * H]
}

/* ---------- 놀이 ---------- */

const asking = () => !askBox.hidden
const itemAt = (cell) => (cell ? game.shelves[cell.shelf].front[cell.slot] : -1)
const hasRoom = (i) => game.shelves[i].front.includes(-1)
const nameOf = (item) => t(NAMES[item])

// 통과한 판이면 다음 단계로, 시간이 다 된 판이면 같은 단계를 처음부터, 시작 전이면 시계를 돌린다
function proceed() {
  if (game.won || game.over) {
    if (performance.now() - endAt > END_MS) (game.won ? nextLevel : retry)()
    return true
  }
  if (!started) {
    begin()
    return true
  }
  return false
}

function begin() {
  started = true
  startTimer(clock, performance.now())
  Sound.play('go')
  showBar()
  announce()
  say(t('시작! {s}초 안에 {n}묶음을 치우세요', { s: timeLimit(game.level), n: game.sets }))
  dirty = true
}

const playing = () => started && !game.won && !game.over && !asking()

// 칸을 눌렀다 (또는 끌어 놓았다). cell 이 null 이면 선반 밖
function tapCell(cell, dropped = false) {
  if (asking() || proceed()) return
  hintAt = null
  const now = performance.now()
  if (!cell) {
    sel = null
    dirty = true
    return
  }
  const item = itemAt(cell)
  if (!sel) {
    if (item < 0) return shake(cell.shelf, now)
    return lift(cell, now)
  }
  if (sel.shelf === cell.shelf) {
    // 같은 선반: 다른 물건이면 바꿔 들고, 같은 물건이나 빈 칸이면 내려놓는다
    if (item >= 0 && cell.slot !== sel.slot && !dropped) return lift(cell, now)
    sel = null
    dirty = true
    return
  }
  if (!hasRoom(cell.shelf)) {
    // 꽉 찬 선반: 그 물건을 바꿔 든다 (끌어 놓은 거면 흔든다)
    if (item >= 0 && !dropped) return lift(cell, now)
    sel = null
    return shake(cell.shelf, now)
  }
  put(sel, cell.shelf, item < 0 ? cell.slot : undefined, now)
}

function put(from, to, toSlot, now) {
  const [x0, y0] = drag?.moved ? [drag.x, drag.y] : liftedCenter(from)
  const res = move(game, from.shelf, from.slot, to, toSlot)
  sel = null
  drag = null
  if (!res) return
  if (game.moves === 1) logEvent('start')
  const quick = calm()
  if (!quick) flies.push({ item: res.item, x0, y0, shelf: to, slot: res.toSlot, t0: now })
  const land = quick ? now : now + FLY_MS
  Sound.play('put')
  if (res.cleared) {
    // 셋이 모였다: 날아와 닿으면 셋이 사라지고, 그 뒤 뒷줄이 앞으로
    const before = game.history[game.history.length - 1][to].front
    const slots = before.map((c, k) => (c === res.item ? k : -1)).filter((k) => k >= 0)
    if (!quick) {
      pops.set(to, { item: res.item, slots, last: res.toSlot, t0: land })
      if (game.shelves[to].front.some((c) => c >= 0)) slides.set(to, land + POP_MS)
    }
    setTimeout(() => Sound.play('done'), land - now)
    const [cx, cy] = slotCenter(to, 1)
    let text = '✓'
    if (timed() && game.done > bonusCount) {
      bonusCount = game.done
      const plus = bonusSeconds(game.level)
      bonusMs += plus * 1000
      text = t('+{s}초', { s: plus.toFixed(1) })
    }
    fx.push({ kind: 'text', t0: land, dur: 900, x: cx, y: cy - rects[to].size * 0.8, text })
  }
  // 옮겨 낸 선반 앞줄이 비어 뒷줄이 나왔다
  if (!quick && res.pulled.includes(from.shelf)) slides.set(from.shelf, now)
  if (game.won) win(land + (res.cleared ? POP_MS : 0))
  else {
    stuck = !hasMove(game)
    if (stuck) say(t('빈 칸이 없어요. 되돌리거나 선반을 더하세요'))
    else if (res.cleared) say(t('{item} 셋 치움. {n}묶음 남음', { item: nameOf(res.item), n: game.sets - game.done }))
    else say(t('{item}, {n}번 선반에 놓았어요', { item: nameOf(res.item), n: to + 1 }))
  }
  showBar()
  save()
  dirty = true
}

// 든 물건이 지금 그려지는 자리
function liftedCenter(cell) {
  const [x, y] = slotCenter(cell.shelf, cell.slot)
  return [x, y - rects[cell.shelf].size * 0.35]
}

function lift(cell, now) {
  sel = cell
  selAt = now
  Sound.play('pick')
  say(t('{n}번 선반의 {item}. 놓을 선반을 고르세요', { n: cell.shelf + 1, item: nameOf(itemAt(cell)) }))
  dirty = true
}

function shake(i, now) {
  shakes.set(i, now)
  Sound.play('bad')
  if (Sound.on) navigator.vibrate?.(30)
  say(hasRoom(i) ? t('빈 칸이에요. 먼저 물건을 고르세요') : t('빈 칸이 없는 선반이에요'))
  dirty = true
}

function stopAnims() {
  flies = []
  pops = new Map()
  slides = new Map()
}

function doUndo() {
  if (!playing()) return
  const res = undo(game)
  if (!res) {
    if (game.history.length && game.undos <= 0) say(t('되돌리기를 다 썼어요'))
    return
  }
  stopAnims()
  sel = null
  hintAt = null
  stuck = !hasMove(game)
  Sound.play('undo')
  say(t('한 수 되돌렸어요. 되돌리기 {n}번 남음', { n: game.undos }))
  showBar()
  save()
  dirty = true
}

function doAdd() {
  if (!playing() || !addShelf(game)) return
  stopAnims()
  sel = null
  hintAt = null
  stuck = false
  layout()
  Sound.play('add')
  say(t('빈 선반을 하나 더 놓았어요'))
  showBar()
  save()
}

function doHint() {
  if (!playing()) return
  if (game.maxHints === 0) return say(t('이 단계는 힌트가 없어요'))
  const res = useHint(game)
  if (!res) return
  const now = performance.now()
  if (res.stuck) {
    const text = res.aborted ? t('길을 못 찾았어요') : t('이대로는 안 풀려요')
    fx.push({ kind: 'banner', t0: now, dur: 1800, text, sub: game.extra > 0 ? t('되돌리거나 선반을 더해 보세요') : t('되돌려 보세요') })
    say(t('{text}. 되돌려 보세요 (힌트는 줄지 않았어요)', { text }))
    dirty = true
    return
  }
  sel = null
  hintAt = { ...res, t0: now }
  Sound.play('hint')
  say(t('{from}번 선반의 {item}, {to}번 선반으로 옮겨 보세요', { from: res.from + 1, item: nameOf(res.item), to: res.to + 1 }))
  showBar()
  save()
  dirty = true
}

function win(at) {
  // 1단계부터 이어 온 판이면 순위에 올린다
  const ranked = runs[mode].win(game.level)
  if (ranked) hall.offer(LEAGUE[mode], ranked, { repeat: true })
  const best = store.read(BEST_KEYS[mode], 0)
  if (!(best >= game.level)) store.write(BEST_KEYS[mode], game.level)
  endAt = at
  sel = null
  stuck = false
  pauseTimer(clock, performance.now())
  logEvent('clear')
  const perfect = game.hints === game.maxHints && game.added === 0 && game.undos === game.maxUndos
  fx.push({ kind: 'banner', t0: at + 150, dur: 1300, text: perfect ? t('완벽해요!') : t('통과!') })
  setTimeout(() => {
    Sound.play('clear')
    celebrate(confetti, { duration: perfect ? 2200 : 1500 })
  }, Math.max(0, at - performance.now()) + 180)
  say(t('{n}단계 통과! {moves}번 옮겼어요. 화면을 누르면 다음 단계', { n: game.level, moves: game.moves }))
}

function lose(now) {
  endAt = now
  runs[mode].stop()
  sel = null
  drag = null
  hintAt = null
  stuck = false
  stopAnims()
  pauseTimer(clock, now)
  logEvent('over')
  Sound.play('over')
  if (Sound.on) navigator.vibrate?.([60, 40, 60])
  say(t('시간이 다 됐어요. 화면을 누르면 이 단계를 처음부터'))
}

// 이 단계부터 바뀌는 규칙 - 단계 규칙(logic.js levelSpec)을 바로 앞 단계와 견줘서 찾는다
function news(level) {
  if (level <= 1) return ''
  const now = levelSpec(level)
  const before = levelSpec(level - 1)
  const changes = []
  if (now.extra !== before.extra) changes.push(now.extra ? t('선반 더하기 {n}번', { n: now.extra }) : t('선반 더하기 없음'))
  if (now.undos !== before.undos) changes.push(t('되돌리기 {n}번', { n: now.undos }))
  if (now.hints !== before.hints) changes.push(now.hints ? t('힌트 {n}번', { n: now.hints }) : t('힌트 없음'))
  if (now.scramble > before.scramble && level > 3) changes.push(t('더 엉킨 판'))
  if (changes.length) return changes.join(' · ')
  if (now.hidden && !before.hidden) return t('뒷줄이 안 보여요')
  if (now.empties < before.empties) return t('빈 칸이 {n}개뿐이에요', { n: now.empties })
  if (now.shelves !== before.shelves) return t('선반이 {n}개예요', { n: now.shelves })
  return ''
}

function announce() {
  if (!started) return
  const sub = news(game.level)
  if (!sub && !game.hidden) return
  fx.push({ kind: 'banner', t0: performance.now() + 150, dur: sub ? 1900 : 1200, text: game.hidden ? t('가린 판') : t('{n}단계', { n: game.level }), sub })
}

function nextLevel() {
  start(createGame(game.level + 1))
  sayLevel()
}

function retry() {
  start(restart(game))
  say(tapToStart(t('{n}단계 처음부터', { n: game.level })))
}

const tapToStart = (text) => (started ? text : `${text}. ${t('화면을 누르면 시작')}`)
const sayLevel = () => say(tapToStart(`${modeTag()}${t('{n}단계', { n: game.level })}`))

function start(next) {
  game = next
  share.hide()
  queueMicrotask(() => runs[mode].open(game.level, !trial)) // 아래 save() 가 체험 판(trial)을 풀 수 있어 그 뒤에 연다
  started = !timed()
  clock = createTimer()
  bonusMs = 0
  bonusCount = game.done
  sel = null
  drag = null
  cursor = null
  stopAnims()
  shakes = new Map()
  fx = []
  hintAt = null
  stuck = !game.won && !hasMove(game)
  endAt = 0
  againUntil = 0
  againBtn.textContent = t('다시')
  layout()
  save()
  showBar()
  showMode()
  announce()
  // 다음 단계 판은 화면이 쉬는 동안 미리 만들어 둔다
  const level = game.level + 1
  ;(window.requestIdleCallback ?? setTimeout)(() => prepare(level))
}

// 다 푼 판은 다음 단계로 저장한다. 전문가 모드는 하던 판을 저장하지 않고 단계만 남긴다
function save() {
  if (trial) {
    if ((game.won ? game.level + 1 : game.level) <= savedLevel) return
    trial = false
  }
  const key = SAVE_KEYS[mode]
  if (game.won) store.write(key, freshSnapshot(game.level + 1))
  else if (timed()) store.write(key, freshSnapshot(game.level))
  else store.write(key, snapshot(game))
}

function setMode(next) {
  if (next === mode) return
  save()
  runs[mode].stop()
  mode = next
  hall.show(LEAGUE[mode])
  store.write(MODE_KEY, mode)
  trial = false
  start(load(mode))
  askBox.hidden = true
  if (askResume()) return
  sayLevel()
}

function showMode() {
  for (const [m, btn] of Object.entries(modeBtns)) btn.setAttribute('aria-pressed', String(m === mode))
  clockBox.hidden = !timed()
  shownClock = ''
}

const timeLeft = (now) => Math.max(0, timeLimit(game.level) * 1000 + bonusMs - timerMs(clock, now))
function showClock(now) {
  if (!timed()) return
  const left = timeLeft(now) / 1000
  const text = left < 10 ? left.toFixed(1) : String(Math.ceil(left))
  if (text === shownClock) return
  shownClock = text
  clockBox.textContent = t('⏱ {s}초', { s: text })
  clockBox.classList.toggle('low', left < 10 && started && !game.won)
}
document.addEventListener('visibilitychange', () => {
  if (!timed() || !started || game.won || game.over) return
  if (document.hidden) pauseTimer(clock, performance.now())
  else startTimer(clock, performance.now())
})

/* ---------- 다시 왔을 때: 지난번 단계부터 이어서 할지 묻기 ---------- */

function askResume() {
  if (game.level <= 1) return false
  const best = store.read(BEST_KEYS[mode], 0)
  $('#ask-title').textContent = t('{mode}지난번 {n}단계까지 했어요', { mode: modeTag(), n: game.level })
  $('#ask-best').textContent = best ? t('지금까지 최고 {n}단계 통과', { n: best }) : ''
  askContinue.textContent = t('{n}단계부터 이어서', { n: game.level })
  fx = []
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
  announce()
  sayLevel()
  dirty = true
})
askRestart.addEventListener('click', () => {
  closeAsk()
  trial = false
  start(createGame(1))
  say(t('1단계부터 다시 합니다'))
})

/* ---------- 누르기·끌기·버튼·자판 ---------- */

canvas.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return
  const [x, y] = toLogical(e)
  const cell = cellAt(x, y)
  const had = sel
  tapCell(cell)
  // 방금 집었으면 끌 수도 있다
  if (sel && sel !== had && !game.won && !game.over) {
    drag = { x, y, sx: x, sy: y, moved: false }
    canvas.setPointerCapture?.(e.pointerId)
  }
})
canvas.addEventListener('pointermove', (e) => {
  if (!drag) return
  const [x, y] = toLogical(e)
  drag.x = x
  drag.y = y
  if (!drag.moved && Math.hypot(x - drag.sx, y - drag.sy) > DRAG_PX) drag.moved = true
  if (drag.moved) dirty = true
})
function endDrag(e, cancel) {
  if (!drag) return
  const moved = drag.moved
  const [x, y] = toLogical(e)
  if (!moved || cancel) {
    drag = null
    dirty = true
    return
  }
  drag.x = x
  drag.y = y
  const cell = cellAt(x, y)
  if (!cell || !sel || cell.shelf === sel.shelf) {
    // 제자리나 선반 밖에 놓으면 내려놓기만 한다
    sel = null
    drag = null
    dirty = true
    return
  }
  tapCell(cell, true)
  drag = null
  dirty = true
}
canvas.addEventListener('pointerup', (e) => endDrag(e, false))
canvas.addEventListener('pointercancel', (e) => endDrag(e, true))

againBtn.addEventListener('click', () => {
  if (asking()) return
  const now = performance.now()
  if (game.moves > 0 && !game.won && !game.over && now > againUntil) {
    againUntil = now + AGAIN_MS
    againBtn.textContent = t('한 번 더')
    setTimeout(() => {
      if (performance.now() >= againUntil) againBtn.textContent = t('다시')
    }, AGAIN_MS)
    return
  }
  retry()
})
modeBtns.normal.addEventListener('click', () => setMode('normal'))
modeBtns.expert.addEventListener('click', () => setMode('expert'))
undoBtn.addEventListener('click', doUndo)
addBtn.addEventListener('click', doAdd)
hintBtn.addEventListener('click', doHint)
bindSoundButton(soundBtn, Sound)

window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || asking()) return
  const onControl = e.target instanceof Element && e.target.closest('button, a, input')
  if (e.code === 'KeyM' && !e.repeat) return soundBtn.click()
  if (e.code === 'KeyH' && !e.repeat) return doHint()
  if (e.code === 'KeyZ' || e.code === 'Backspace') {
    if (!onControl) e.preventDefault()
    return doUndo()
  }
  const n = game.shelves.length * SLOTS
  const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols * SLOTS, ArrowUp: -cols * SLOTS }[e.code]
  if (step && playing()) {
    e.preventDefault()
    const at = cursor ? cursor.shelf * SLOTS + cursor.slot : -1
    const next = at === -1 ? (sel ? sel.shelf * SLOTS + sel.slot : 0) : (((at + step) % n) + n) % n
    cursor = { shelf: Math.floor(next / SLOTS), slot: next % SLOTS }
    const item = itemAt(cursor)
    say(item >= 0 ? t('{n}번 선반, {item}', { n: cursor.shelf + 1, item: nameOf(item) }) : t('{n}번 선반, 빈 칸', { n: cursor.shelf + 1 }))
    dirty = true
    return
  }
  if (e.code === 'Escape') {
    sel = null
    dirty = true
  }
  if ((e.code === 'Enter' || e.code === 'Space') && !onControl) {
    e.preventDefault()
    if (proceed()) return
    if (!cursor) cursor = { shelf: 0, slot: 0 }
    tapCell(cursor)
  }
})

function showBar() {
  levelBox.textContent = [t('{n}단계', { n: game.level }), game.hidden && t('가린 판')].filter(Boolean).join(' · ')
  movesBox.textContent = t('{n}번', { n: game.moves })
  undoBtn.textContent = t('되돌리기 {n}', { n: game.undos })
  const off = !started || game.won || game.over
  undoBtn.disabled = off || game.undos <= 0 || !game.history.length
  addBtn.textContent = t('선반 더하기 {n}', { n: game.extra })
  addBtn.disabled = off || game.extra <= 0
  hintBtn.textContent = t('힌트 {n}', { n: game.hints })
  hintBtn.disabled = off || game.hints <= 0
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
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  dirty = true
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath()
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r)
  else ctx.rect(x, y, w, h)
}

const ease = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : p * p * (3 - 2 * p))
const clamp01 = (p) => Math.max(0, Math.min(1, p))

// 물건 그림 12가지 - 모양과 색이 다 다르다 (색이 헷갈려도 모양으로 가린다). (x, y) 가운데, s 크기
function drawItem(c, x, y, s) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s / 40, s / 40) // 40 칸짜리 그림판에 그린다
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  const fill = (color) => {
    ctx.fillStyle = color
    ctx.fill()
  }
  const line = (color, w = 2.5) => {
    ctx.strokeStyle = color
    ctx.lineWidth = w
    ctx.stroke()
  }
  const dot = (px, py, r, color) => {
    ctx.beginPath()
    ctx.arc(px, py, r, 0, Math.PI * 2)
    fill(color)
  }
  ctx.beginPath()
  switch (c) {
    case 0: // 사과
      ctx.moveTo(0, -10)
      ctx.bezierCurveTo(10, -20, 22, -6, 16, 8)
      ctx.bezierCurveTo(12, 18, 4, 19, 0, 15)
      ctx.bezierCurveTo(-4, 19, -12, 18, -16, 8)
      ctx.bezierCurveTo(-22, -6, -10, -20, 0, -10)
      fill('#d9473c')
      ctx.beginPath()
      ctx.moveTo(0, -10)
      ctx.lineTo(1, -18)
      line('#6b4a2e', 2.5)
      ctx.beginPath()
      ctx.ellipse(6, -17, 6, 3, -0.5, 0, Math.PI * 2)
      fill('#4fa35a')
      dot(-8, -2, 3, 'rgba(255,255,255,0.45)')
      break
    case 1: // 레몬
      ctx.moveTo(-19, 0)
      ctx.bezierCurveTo(-14, -15, 14, -15, 19, 0)
      ctx.bezierCurveTo(14, 15, -14, 15, -19, 0)
      fill('#f2cc35')
      line('#c99d14', 1.5)
      dot(-6, -5, 2.6, 'rgba(255,255,255,0.55)')
      break
    case 2: // 찻잔
      ctx.moveTo(-16, -8)
      ctx.lineTo(12, -8)
      ctx.bezierCurveTo(12, 8, 6, 14, -2, 14)
      ctx.bezierCurveTo(-10, 14, -16, 8, -16, -8)
      fill('#3f7fd9')
      ctx.beginPath()
      ctx.arc(14, 0, 5, -Math.PI / 2, Math.PI / 2)
      line('#3f7fd9', 3.5)
      ctx.beginPath()
      ctx.ellipse(-2, 17, 15, 3, 0, 0, Math.PI * 2)
      fill('#2c5ea8')
      ctx.beginPath()
      ctx.moveTo(-6, -14)
      ctx.quadraticCurveTo(-2, -18, -6, -22)
      line('#9fb7d9', 2)
      break
    case 3: // 화분
      ctx.moveTo(-14, 0)
      ctx.lineTo(14, 0)
      ctx.lineTo(10, 18)
      ctx.lineTo(-10, 18)
      ctx.closePath()
      fill('#c96a45')
      ctx.beginPath()
      ctx.rect(-16, -3, 32, 6)
      fill('#b05a38')
      ctx.beginPath()
      ctx.moveTo(0, -3)
      ctx.lineTo(0, -14)
      line('#3f8f4a', 2.5)
      ctx.beginPath()
      ctx.ellipse(-6, -14, 7, 4, 0.5, 0, Math.PI * 2)
      fill('#4fae5b')
      ctx.beginPath()
      ctx.ellipse(6, -17, 7, 4, -0.5, 0, Math.PI * 2)
      fill('#4fae5b')
      break
    case 4: {
      // 별사탕
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + (k * Math.PI) / 5
        const r = k % 2 ? 8 : 19
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r)
      }
      ctx.closePath()
      fill('#9a62c9')
      dot(-4, -4, 3, 'rgba(255,255,255,0.5)')
      break
    }
    case 5: // 하트
      ctx.moveTo(0, 17)
      ctx.bezierCurveTo(-22, 2, -16, -18, 0, -8)
      ctx.bezierCurveTo(16, -18, 22, 2, 0, 17)
      fill('#ef7fb0')
      dot(-8, -6, 3, 'rgba(255,255,255,0.5)')
      break
    case 6: // 우유병
      ctx.moveTo(-6, -14)
      ctx.lineTo(6, -14)
      ctx.lineTo(6, -8)
      ctx.lineTo(11, -2)
      ctx.lineTo(11, 18)
      ctx.lineTo(-11, 18)
      ctx.lineTo(-11, -2)
      ctx.lineTo(-6, -8)
      ctx.closePath()
      fill('#f7f5ef')
      line('#a6a29a', 1.8)
      ctx.beginPath()
      ctx.rect(-7, -20, 14, 6)
      fill('#5cc8d6')
      ctx.beginPath()
      ctx.rect(-11, 4, 22, 7)
      fill('#5cc8d6')
      break
    case 7: // 양초
      ctx.rect(-8, -6, 16, 24)
      fill('#f3e3c3')
      line('#c9b48a', 1.5)
      ctx.beginPath()
      ctx.moveTo(0, -6)
      ctx.lineTo(0, -10)
      line('#3a322c', 1.5)
      ctx.beginPath()
      ctx.moveTo(0, -22)
      ctx.quadraticCurveTo(7, -14, 0, -10)
      ctx.quadraticCurveTo(-7, -14, 0, -22)
      fill('#f08a35')
      break
    case 8: // 도토리
      ctx.moveTo(-12, -2)
      ctx.lineTo(12, -2)
      ctx.bezierCurveTo(12, 10, 4, 18, 0, 19)
      ctx.bezierCurveTo(-4, 18, -12, 10, -12, -2)
      fill('#b27a45')
      ctx.beginPath()
      ctx.ellipse(0, -5, 15, 8, 0, Math.PI, 0)
      ctx.closePath()
      fill('#6e4b2d')
      ctx.beginPath()
      ctx.moveTo(0, -12)
      ctx.lineTo(2, -18)
      line('#6e4b2d', 3)
      break
    case 9: // 물방울
      ctx.moveTo(0, -20)
      ctx.bezierCurveTo(8, -8, 15, 0, 15, 6)
      ctx.arc(0, 6, 15, 0, Math.PI)
      ctx.bezierCurveTo(-15, 0, -8, -8, 0, -20)
      fill('#5cb6e8')
      dot(-6, 6, 3.5, 'rgba(255,255,255,0.6)')
      break
    case 10: // 단추
      ctx.arc(0, 0, 17, 0, Math.PI * 2)
      fill('#f08a35')
      ctx.beginPath()
      ctx.arc(0, 0, 12, 0, Math.PI * 2)
      line('rgba(120,60,20,0.35)', 1.8)
      for (const [px, py] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) dot(px, py, 2.4, '#8a4a1e')
      break
    default: // 잎
      ctx.moveTo(-16, 16)
      ctx.bezierCurveTo(-16, -6, 0, -18, 18, -18)
      ctx.bezierCurveTo(18, 2, 6, 16, -16, 16)
      fill('#3f9a56')
      ctx.beginPath()
      ctx.moveTo(-16, 16)
      ctx.quadraticCurveTo(0, 0, 12, -12)
      line('#cfe8c4', 1.8)
  }
  ctx.restore()
}

// 가린 뒷줄 물건: 회색 동그라미에 물음표
function drawUnknown(x, y, s) {
  ctx.beginPath()
  ctx.arc(x, y, s * 0.36, 0, Math.PI * 2)
  ctx.fillStyle = LOOK.hidden
  ctx.fill()
  ctx.fillStyle = LOOK.hiddenInk
  ctx.font = `700 ${Math.round(s * 0.38)}px ${FONT}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('?', x, y + 1)
}

// 선반 하나 (틀·뒷줄 엿보기·앞줄). 날아오는 중인 칸·사라지는 중인 칸은 따로 그린다
function drawShelf(i, now) {
  const r = rects[i]
  const s = game.shelves[i]
  let dx = 0
  const sh = shakes.get(i)
  if (sh !== undefined) {
    const p = (now - sh) / SHAKE_MS
    if (p < 1) dx = Math.sin(p * Math.PI * 6) * 4 * (1 - p)
  }
  ctx.save()
  ctx.translate(dx, 0)
  // 틀
  roundRect(r.x, r.y, r.w, r.h, 10)
  ctx.fillStyle = LOOK.back
  ctx.fill()
  ctx.strokeStyle = LOOK.woodEdge
  ctx.lineWidth = 2
  ctx.stroke()
  const plank = r.h * 0.14
  roundRect(r.x + 3, r.y + r.h - plank - 2, r.w - 6, plank, 4)
  ctx.fillStyle = LOOK.plank
  ctx.fill()
  // 힌트: 옮길 물건이 있는 선반과 놓을 선반 둘레가 금빛으로
  const hinting = hintAt && now - hintAt.t0 < HINT_MS && (i === hintAt.from || i === hintAt.to)
  if (hinting) {
    const pulse = 0.5 + 0.5 * Math.sin(((now - hintAt.t0) / 260) * Math.PI)
    roundRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12)
    ctx.strokeStyle = LOOK.glow
    ctx.lineWidth = 4 + pulse * 3
    ctx.stroke()
  }
  const slideAt = slides.get(i)
  const sliding = slideAt !== undefined && now < slideAt + SLIDE_MS
  const pop = pops.get(i)
  const popping = pop && now < pop.t0 + POP_MS
  const peek = (row, k) => row && row[k] >= 0
  // 뒷줄 엿보기 (바로 뒷줄만, 작고 흐리게). 앞으로 나오는 중이면 그다음 줄을 엿본다
  const backRow = s.back[0]
  const size = r.size
  if (backRow) {
    ctx.globalAlpha = game.hidden ? 1 : 0.42
    for (let k = 0; k < SLOTS; k++) {
      if (!peek(backRow, k)) continue
      const [x, y] = slotCenter(i, k)
      if (game.hidden) drawUnknown(x, y - size * 0.62, size * 0.8)
      else drawItem(backRow[k], x, y - size * 0.62, size * 0.72)
    }
    ctx.globalAlpha = 1
    // 그 뒤로 몇 줄 더 있는지
    if (s.back.length > 1) {
      ctx.font = `700 11px ${FONT}`
      ctx.fillStyle = LOOK.soft
      ctx.textAlign = 'right'
      ctx.textBaseline = 'top'
      ctx.fillText(t('+{n}줄', { n: s.back.length - 1 }), r.x + r.w - 6, r.y + 4)
    }
  }
  // 앞줄
  const front = s.front
  for (let k = 0; k < SLOTS; k++) {
    const [x, y] = slotCenter(i, k)
    // 빈 칸 자리 표시
    ctx.beginPath()
    ctx.ellipse(x, y + size * 0.5, size * 0.34, size * 0.08, 0, 0, Math.PI * 2)
    ctx.fillStyle = LOOK.slot
    ctx.fill()
    if (popping) continue // 사라지는 셋을 그리는 동안 새 앞줄은 아직 안 보인다
    const c = front[k]
    if (c < 0) continue
    if (sel && sel.shelf === i && sel.slot === k) continue // 든 물건은 위에 따로
    if (flies.some((f) => f.shelf === i && f.slot === k && now < f.t0 + FLY_MS)) continue // 날아오는 중
    let yy = y
    let sc = 1
    if (sliding) {
      const p = ease((now - slideAt) / SLIDE_MS)
      yy = y - size * 0.62 * (1 - p)
      sc = 0.72 + 0.28 * p
      ctx.globalAlpha = 0.42 + 0.58 * p
    }
    drawItem(c, x, yy, size * sc)
    ctx.globalAlpha = 1
  }
  // 셋이 모여 사라진다: 날아와 닿기 전에는 원래 둘만, 닿으면 셋이 커지며 흐려진다
  if (popping) {
    for (const k of [...pop.slots, pop.last]) {
      const [x, y] = slotCenter(i, k)
      if (now < pop.t0) {
        if (k !== pop.last) drawItem(pop.item, x, y, size)
        continue
      }
      const p = clamp01((now - pop.t0) / POP_MS)
      ctx.globalAlpha = 1 - p
      drawItem(pop.item, x, y - p * size * 0.3, size * (1 + 0.35 * p))
      ctx.globalAlpha = 1
    }
  }
  // 힌트 칸: 옮길 물건 아래 금빛 점, 놓을 선반 위 세모
  if (hinting) {
    if (i === hintAt.from) {
      const [x, y] = slotCenter(i, hintAt.slot)
      ctx.beginPath()
      ctx.arc(x, y, size * 0.58, 0, Math.PI * 2)
      ctx.strokeStyle = LOOK.gold
      ctx.lineWidth = 2.5
      ctx.stroke()
    }
    if (i === hintAt.to) {
      const [x, y] = slotCenter(i, hintAt.toSlot)
      const bob = Math.sin(((now - hintAt.t0) / 300) * Math.PI) * 3
      ctx.beginPath()
      ctx.moveTo(x, y - size * 0.2 + bob)
      ctx.lineTo(x - 8, y - size * 0.2 - 12 + bob)
      ctx.lineTo(x + 8, y - size * 0.2 - 12 + bob)
      ctx.closePath()
      ctx.fillStyle = LOOK.gold
      ctx.fill()
    }
  }
  // 자판으로 고른 칸: 아래 밑줄
  if (cursor && cursor.shelf === i && document.activeElement === canvas) {
    const [x] = slotCenter(i, cursor.slot)
    roundRect(x - size * 0.4, r.y + r.h - plank + 2, size * 0.8, 3, 1.5)
    ctx.fillStyle = LOOK.ink
    ctx.fill()
  }
  ctx.restore()
}

function drawBoard(now) {
  rects.forEach((_, i) => drawShelf(i, now))
  // 날아가는 물건
  for (const f of flies) {
    const p = (now - f.t0) / FLY_MS
    if (p >= 1) continue
    const [x1, y1] = slotCenter(f.shelf, f.slot)
    const q = ease(p)
    const arc = Math.sin(q * Math.PI) * 26
    drawItem(f.item, f.x0 + (x1 - f.x0) * q, f.y0 + (y1 - f.y0) * q - arc, rects[f.shelf].size)
  }
  // 든 물건: 조금 들려 있고, 끄는 중이면 손가락을 따라간다
  if (sel) {
    const item = itemAt(sel)
    if (item >= 0) {
      const size = rects[sel.shelf].size
      if (drag?.moved) drawItem(item, drag.x, drag.y - size * 0.3, size * 1.1)
      else {
        const [x, y] = slotCenter(sel.shelf, sel.slot)
        const lift = ease((now - selAt) / LIFT_MS)
        ctx.beginPath()
        ctx.ellipse(x, y + size * 0.5, size * 0.3, size * 0.07, 0, 0, Math.PI * 2)
        ctx.fillStyle = LOOK.glow
        ctx.fill()
        drawItem(item, x, y - size * 0.35 * lift, size * (1 + 0.08 * lift))
      }
    }
  }
}

function drawFx(now, kind) {
  for (const f of fx) {
    if (f.kind !== kind || now < f.t0) continue
    const p = (now - f.t0) / f.dur
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    if (kind === 'text') {
      ctx.globalAlpha = 1 - p
      ctx.fillStyle = LOOK.gold
      ctx.font = `800 20px ${FONT}`
      ctx.fillText(f.text, f.x, f.y - p * 18)
    } else {
      ctx.globalAlpha = p < 0.15 ? p / 0.15 : p > 0.75 ? (1 - p) / 0.25 : 1
      const s = 0.85 + 0.15 * ease(p / 0.15)
      const boxH = f.sub ? 92 : 64
      roundRect(30, H / 2 - boxH / 2, W - 60, boxH, 16)
      ctx.fillStyle = LOOK.shade
      ctx.fill()
      ctx.save()
      ctx.translate(W / 2, H / 2 - (f.sub ? 14 : 0))
      ctx.scale(s, s)
      ctx.fillStyle = LOOK.ink
      ctx.font = `800 30px ${FONT}`
      ctx.fillText(f.text, 0, 0)
      ctx.restore()
      if (f.sub) {
        ctx.fillStyle = LOOK.soft
        ctx.font = `600 15px ${FONT}`
        ctx.fillText(f.sub, W / 2, H / 2 + 22)
      }
    }
    ctx.globalAlpha = 1
  }
}

// 화면 아래 작은 알약 글씨
function pill(text, y) {
  ctx.font = `600 13px ${FONT}`
  const w = ctx.measureText(text).width + 28
  roundRect(W / 2 - w / 2, y, w, 26, 13)
  ctx.fillStyle = LOOK.shade
  ctx.fill()
  ctx.strokeStyle = LOOK.line
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.fillStyle = LOOK.soft
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, W / 2, y + 14)
}

function cover(alpha, title, note, action, actionColor) {
  ctx.globalAlpha = alpha
  roundRect(4, 4, W - 8, H - 8, 12)
  ctx.fillStyle = LOOK.shade
  ctx.fill()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = LOOK.ink
  ctx.font = `800 34px ${FONT}`
  ctx.fillText(title, W / 2, H / 2 - 16)
  ctx.font = `15px ${FONT}`
  ctx.fillStyle = LOOK.soft
  ctx.fillText(note, W / 2, H / 2 + 20)
  if (action) {
    ctx.font = `700 15px ${FONT}`
    ctx.fillStyle = actionColor
    ctx.fillText(action, W / 2, H / 2 + 56)
  }
  ctx.globalAlpha = 1
}

function drawEnd(now) {
  const since = now - endAt
  const fade = clamp01((since - (game.won ? END_MS : 300)) / 250)
  if (fade <= 0) return
  const ready = since > END_MS
  if (game.over) return cover(fade, t('시간이 다 됐어요'), t('같은 판을 처음부터 다시 합니다'), ready && t('눌러서 다시'), LOOK.soft)
  cover(fade, t('{n}단계 통과', { n: game.level }), clearNote(now), ready && t('눌러서 다음 단계 →'), LOOK.gold)
}

// 통과 화면·공유 카드의 한 줄: "41번 옮겨서 · 도움 없이", 전문가는 앞에 "62.4초 남기고"
function clearNote(now) {
  const used = { undos: game.maxUndos - game.undos, hints: game.maxHints - game.hints }
  const helped = [used.undos && t('되돌리기 {n}', { n: used.undos }), game.added && t('선반 더하기'), used.hints && t('힌트 {n}', { n: used.hints })].filter(Boolean)
  const note = [t('{n}번 옮겨서', { n: game.moves }), ...(helped.length ? helped : [t('도움 없이')])].join(' · ')
  return timed() ? `${t('{s}초 남기고', { s: (timeLeft(now) / 1000).toFixed(1) })} · ${note}` : note
}

// 공유 카드에 넣을 그림: 다 치운 판은 비어 있으니, 이 단계의 처음 판을 밝은 색으로 그린다
function boardShot() {
  const first = createGame(game.level)
  const pad = 12
  const keep = [ctx, LOOK, game, sel, cursor, hintAt, flies, pops, slides, shakes, rects, cols]
  const cv = document.createElement('canvas')
  try {
    game = first
    layout()
    const x0 = Math.max(0, Math.min(...rects.map((r) => r.x)) - pad)
    const y0 = Math.max(0, Math.min(...rects.map((r) => r.y)) - pad)
    const x1 = Math.min(W, Math.max(...rects.map((r) => r.x + r.w)) + pad)
    const y1 = Math.min(H, Math.max(...rects.map((r) => r.y + r.h)) + pad)
    cv.width = Math.round((x1 - x0) * 2)
    cv.height = Math.round((y1 - y0) * 2)
    ctx = cv.getContext('2d')
    ctx.setTransform(2, 0, 0, 2, -x0 * 2, -y0 * 2)
    LOOK = LIGHT
    sel = cursor = hintAt = null
    flies = []
    pops = new Map()
    slides = new Map()
    shakes = new Map()
    ctx.fillStyle = '#fffdf8'
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0)
    drawBoard(performance.now() + 60000)
  } finally {
    ;[ctx, LOOK, game, sel, cursor, hintAt, flies, pops, slides, shakes, rects, cols] = keep
    dirty = true
  }
  return cv
}

function draw(now) {
  ctx.clearRect(0, 0, W, H)
  if (!started) {
    // 전문가 모드 시작 전: 판을 가리고 몇 초인지 알려 준다
    const sub = news(game.level)
    const rules = [t('{n}묶음', { n: game.sets }), t('{s}초 안에', { s: timeLimit(game.level) }), game.hidden && t('가린 판')]
    cover(1, `${modeTag()}${t('{n}단계', { n: game.level })}`, rules.filter(Boolean).join(' · '), t('눌러서 시작'), LOOK.gold)
    if (sub) {
      ctx.font = `600 13px ${FONT}`
      ctx.fillStyle = LOOK.soft
      ctx.fillText(t('이 단계부터: {rules}', { rules: sub }), W / 2, H / 2 + 88)
    }
    return
  }
  drawBoard(now)
  drawFx(now, 'text')
  if (game.won || game.over) drawEnd(now)
  else if (stuck) pill(t('빈 칸이 없어요 · 되돌리기나 선반 더하기'), H - 34)
  else if (game.moves === 0 && game.level <= 2 && !sel) pill(t('물건을 누르고, 놓을 선반을 누르세요'), H - 34)
  else pill(t('남은 묶음 {n}', { n: game.sets - game.done }), H - 34)
  drawFx(now, 'banner')
}

/* ---------- 돌리기 ---------- */

function frame(now) {
  if (game.won && !share.shown && now - endAt > END_MS) {
    share.show({ mode, headline: t('{n}단계 통과', { n: game.level }), detail: clearNote(now), shot: boardShot })
  }
  if (timed() && started && timeLeft(now) <= 0 && expire(game)) {
    lose(now)
    showBar()
    save()
    dirty = true
  }
  showClock(now)
  if (flies.length) flies = flies.filter((f) => now < f.t0 + FLY_MS)
  for (const [i, p] of pops) if (now >= p.t0 + POP_MS) pops.delete(i)
  for (const [i, t0] of slides) if (now >= t0 + SLIDE_MS) slides.delete(i)
  if (fx.length) fx = fx.filter((f) => now - f.t0 < f.dur)
  for (const [i, t0] of shakes) if (now - t0 >= SHAKE_MS) shakes.delete(i)
  const hinting = hintAt && now - hintAt.t0 < HINT_MS
  if (hintAt && !hinting) hintAt = null
  const lifting = sel && now - selAt < LIFT_MS
  const ending = (game.won || game.over) && now - endAt < END_MS + 300
  const moving = flies.length > 0 || pops.size > 0 || slides.size > 0 || fx.length > 0 || shakes.size > 0 || hinting || lifting || ending
  if (dirty || moving || wasMoving) {
    draw(now)
    dirty = false
  }
  wasMoving = moving
  requestAnimationFrame(frame)
}

darkQuery?.addEventListener?.('change', (e) => {
  LOOK = e.matches ? DARK : LIGHT
  dirty = true
})
canvas.addEventListener('focus', () => (dirty = true))
canvas.addEventListener('blur', () => (dirty = true))
window.addEventListener('resize', resize)
resize()
start(game)
if (!jumped) askResume()
requestAnimationFrame(frame)
runs[mode].open(game.level, !trial)
hall.show(LEAGUE[mode])
mountAd()
