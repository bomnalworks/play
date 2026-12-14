// 봄날 물감 퍼즐 - 화면·입력·소리 (규칙은 logic.js)
//
// 지금 단계와 하던 판, 최고 기록, 무늬 설정은 이 브라우저(localStorage)에만 남는다.
import { track, store } from '../../js/browser.js'
import { createSound, bindSoundButton, FANFARE, GO, TIME_UP } from '../../js/sound.js'
import { celebrate, calm } from '../../js/celebrate.js'
import { mountAd } from '../../js/ad.js'
import { createShare } from '../../js/share.js'
import { createHall } from '../../js/scores.js'
import { createShell } from '../../js/shell.js'
import { popBadge, shakeEl } from '../../js/fx.js'
import { createRun } from '../../js/progress.js'
import { makeT } from '../../js/lang.js'
import * as dicts from './strings.js'
import { createTimer, startTimer, pauseTimer, timerMs } from '../../js/timer.js'
import {
  CAP, MAX_LEVEL, levelSpec, createGame, restart, pour, undo, addTube, useHint, hasMove, tubeDone,
  snapshot, freshSnapshot, restore, prepare, timeLimit, bonusSeconds, expire,
} from './logic.js'

// 보통·전문가(시간 제한) 모드는 단계를 따로 이어 간다. 판은 같다
const SAVE_KEYS = { normal: 'bomnal-pour-save-v1', expert: 'bomnal-pour-expert-v1' }
// 모드별로 깬 가장 높은 단계 - 1단계부터 다시 해도 남는다
const BEST_KEYS = { normal: 'bomnal-pour-best-v1', expert: 'bomnal-pour-expert-best-v1' }
const MODE_KEY = 'bomnal-pour-mode-v1'
const SOUND_KEY = 'bomnal-pour-sound-v1'
const MARKS_KEY = 'bomnal-pour-marks-v1'
const END_MS = 900 // 통과하고 이만큼 지나면 통과 화면이 뜨고, 그때부터 눌러서 넘어간다 (누르던 손 때문에 바로 넘어가지 않게)
const AGAIN_MS = 2500 // 하던 판에서 '다시'를 한 번 누르면 이만큼 기다리며 한 번 더 누르길 받는다
const HINT_MS = 2600 // 힌트 관이 빛나는 시간
const POUR_MS = 620 // 붓는 움직임 (가서 기울이기 → 붓기 → 돌아오기)
const LIFT_MS = 110 // 고른 관이 들리는 시간
const SHAKE_MS = 320

// 화면 배치 (논리 좌표 - 캔버스 360×468. 실제 크기는 CSS 가 정한다)
const W = 360
const H = 468
const PAD = 14
const ROW_GAP = 46
const TILT = 1.05 // 부을 때 기울이는 각도 (라디안, 60도쯤)

// 물감 12색 - 서로 잘 갈리는 색을 앞에 둔다. 판 색은 게임마다 자유(브랜드 가이드), 바탕·글자만 봄날웍스 색
const COLORS = ['#e05a4e', '#3f7fd9', '#f2c73d', '#4fae5b', '#9a62c9', '#f08a35', '#5cc8d6', '#ef7fb0', '#8a5a3b', '#a6a6a6', '#26385e', '#b9d94a']
// 색마다 밝은지 - 무늬를 어두운 색으로 찍을지 밝은 색으로 찍을지
const BRIGHT = COLORS.map((hex) => {
  const v = parseInt(hex.slice(1), 16)
  return ((v >> 16) & 255) * 0.299 + ((v >> 8) & 255) * 0.587 + (v & 255) * 0.114 > 150
})
const FONT = 'Pretendard, "Malgun Gothic", sans-serif'

const LIGHT = { glass: '#8f8173', glassFill: 'rgba(255, 255, 255, 0.55)', shine: 'rgba(255, 255, 255, 0.6)', hidden: '#c9bfb0', hiddenInk: '#6b5f55', ink: '#3a322c', soft: '#6b5f55', shade: 'rgba(247, 244, 237, 0.9)', gold: '#a8781e', glow: 'rgba(168, 120, 30, 0.55)', cork: '#9a7a62', line: '#cfc2ad' }
const DARK = { glass: '#b5a99a', glassFill: 'rgba(255, 255, 255, 0.07)', shine: 'rgba(255, 255, 255, 0.25)', hidden: '#4a4038', hiddenInk: '#b5a99a', ink: '#ede6da', soft: '#b5a99a', shade: 'rgba(30, 26, 22, 0.9)', gold: '#e0b35a', glow: 'rgba(224, 179, 90, 0.6)', cork: '#c9a77c', line: '#4a4038' }
const darkQuery = window.matchMedia?.('(prefers-color-scheme: dark)')
let LOOK = darkQuery?.matches ? DARK : LIGHT

const TUNES = {
  pick: [[523, 0.04, 0]],
  pour: [[392, 0.05, 0], [494, 0.05, 70], [587, 0.06, 140], [698, 0.07, 210]],
  bad: [[160, 0.09, 0], [120, 0.1, 70]],
  done: [[784, 0.07, 0], [988, 0.07, 70], [1319, 0.12, 140]],
  undo: [[523, 0.05, 0], [392, 0.07, 60]],
  add: [[392, 0.06, 0], [523, 0.09, 70]],
  hint: [[784, 0.05, 0], [1047, 0.08, 80]],
  go: GO,
  over: TIME_UP,
  clear: FANFARE,
}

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
const marksBtn = $('#marks')
const statusBox = $('#status')
const askBox = $('#ask')
const askContinue = $('#ask-continue')
const askRestart = $('#ask-restart')
const modeBtns = { normal: $('#mode-normal'), expert: $('#mode-expert') }
const clockBox = $('#clock')

const Sound = createSound(SOUND_KEY, TUNES)
const share = createShare({ wrap: canvas.parentElement, game: t('봄날 물감 퍼즐'), path: '/games/pour/' })
// 명예의 전당: 보통 리그(all)·전문가 리그(expert). 1단계부터 이어 온 통과 단계, 같으면 걸린 시간 (/js/progress.js)
const hall = createHall('pour')
const shell = createShell({ gameId: 'pour' })
const stageLimit = (lv) => Math.ceil(timeLimit(lv) * (shell.isEasy() ? 1.35 : 1))
const LEAGUE = { normal: 'all', expert: 'expert' }
const runs = { normal: createRun('bomnal-pour-run-v1'), expert: createRun('bomnal-pour-expert-run-v1') }
let marks = store.read(MARKS_KEY, false) === true
let mode = store.read(MODE_KEY, 'normal') === 'expert' ? 'expert' : 'normal'
const modeTag = () => (mode === 'expert' ? `${t('전문가')} ` : '')
// 방문 통계 이벤트 - 전문가 모드는 이름에 expert 를 넣는다 (pour_start / pour_expert_start …)
const logEvent = (name) => track(mode === 'expert' ? `pour_expert_${name}` : `pour_${name}`)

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
let clock = createTimer() // 이 판에서 흐른 시간
let bonusMs = 0 // 이 판에서 관을 채우며 더 받은 시간
let bonused = new Set() // 더 받은 색 - 되돌렸다 다시 채워도 한 번만
let shownClock = '' // 시계 칸에 마지막으로 적은 글자 - 같으면 건드리지 않는다

let rects = [] // 관마다 { x, y, w, h } (y 는 입구) - 관 수가 바뀌면 다시 잰다
let unit = 0 // 물감 한 칸 높이
let perRow = 1
let sel = -1 // 들린 관
let selAt = 0
let cursor = -1 // 자판으로 고른 관
let anim = null // 붓는 중 { from, to, color, amount, t0 }
let shakes = new Map() // 관 → 흔들기 시작 시각
let corks = new Map() // 끝난 관 → 마개가 내려앉기 시작한 시각
let fx = [] // 지나가는 글자 { kind: 'text'|'banner', … }
let hintAt = null // { from, to, t0 }
let stuck = false // 부을 곳이 하나도 없다
let endAt = 0
let againUntil = 0
let dirty = true
let wasMoving = false

/* ---------- 배치 ---------- */

// 관이 6개까지는 한 줄, 그보다 많으면 두 줄 (윗줄이 하나 더 많거나 같다)
function layout() {
  const n = game.tubes.length
  const lines = n <= 6 ? 1 : 2
  perRow = Math.ceil(n / lines)
  const slot = (W - PAD * 2) / perRow
  const w = Math.min(46, slot * 0.64)
  unit = Math.min(lines === 1 ? 58 : 38, w * 1.2)
  const h = unit * CAP + unit * 0.5 // 입구 위 여유 반 칸
  const total = lines * h + (lines - 1) * ROW_GAP
  const top = (H - total) / 2 + 12 // 들린 관·힌트 표시가 위로 나갈 자리
  rects = []
  for (let i = 0; i < n; i++) {
    const line = i < perRow ? 0 : 1
    const inLine = line === 0 ? Math.min(perRow, n) : n - perRow
    const k = line === 0 ? i : i - perRow
    const left = (W - slot * inLine) / 2
    rects.push({ x: left + slot * k + (slot - w) / 2, y: top + line * (h + ROW_GAP), w, h, slot })
  }
  dirty = true
}

// 누른 자리의 관. 관 둘레(칸 너비, 위아래 조금 더)를 넉넉히 받는다.
// 두 줄이면 윗줄 아래 여유와 아랫줄 위 여유가 겹칠 수 있어, 겹친 곳에서는 위아래로 더 가까운 관을 고른다
function tubeAt(x, y) {
  let best = -1
  let bestGap = Infinity
  for (let i = 0; i < rects.length; i++) {
    const r = rects[i]
    const pad = (r.slot - r.w) / 2
    if (x < r.x - pad || x > r.x + r.w + pad || y < r.y - unit * 1.2 || y > r.y + r.h + unit * 0.5) continue
    const gap = y < r.y ? r.y - y : y > r.y + r.h ? y - r.y - r.h : 0 // 관 몸통에서 위아래로 떨어진 거리
    if (gap < bestGap) {
      best = i
      bestGap = gap
    }
  }
  return best
}

function toLogical(e) {
  const box = canvas.getBoundingClientRect()
  return [((e.clientX - box.left) / box.width) * W, ((e.clientY - box.top) / box.height) * H]
}

/* ---------- 놀이 ---------- */

const asking = () => !askBox.hidden // '이어서 할까요?' 창이 떠 있다 - 그동안은 그 창의 버튼만 받는다

// 붓는 움직임이 남아 있으면 바로 끝낸다 (다음 손을 기다리게 하지 않는다)
function finishAnim() {
  anim = null
}

// 통과한 판이면 다음 단계로, 시간이 다 된 판이면 같은 단계를 처음부터, 시작 전이면 시계를 돌린다.
// 그런 판이었으면 true (화면 누르기·엔터가 같이 쓴다)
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

// 전문가 모드: '눌러서 시작'을 누르면 시계가 돈다
function begin() {
  started = true
  startTimer(clock, performance.now())
  Sound.play('go')
  showBar()
  announce()
  say(t('시작! {s}초 안에 색 {n}가지를 모으세요', { s: stageLimit(game.level), n: game.colors }))
  dirty = true
}

// 쓸 수 있는 판인가 (시작 전·끝난 판·묻는 창이 떠 있을 때는 버튼을 받지 않는다)
const playing = () => started && !game.won && !game.over && !asking()

function tapTube(i) {
  if (asking() || proceed()) return
  finishAnim()
  hintAt = null
  const now = performance.now()
  if (i < 0) {
    // 관 아닌 곳을 누르면 든 관을 내려놓는다
    sel = -1
    dirty = true
    return
  }
  if (sel === -1) {
    if (!game.tubes[i].length || tubeDone(game, i)) return shake(i, now)
    return lift(i, now)
  }
  if (sel === i) {
    sel = -1
    dirty = true
    return
  }
  const from = sel
  const res = pour(game, from, i)
  if (!res) {
    // 못 붓는 관: 그 관도 집을 수 있으면 그쪽으로 바꿔 든다, 아니면 흔든다
    if (game.tubes[i].length && !tubeDone(game, i)) return lift(i, now)
    sel = -1
    return shake(i, now)
  }
  sel = -1
  if (game.moves === 1) logEvent('start')
  anim = calm() ? null : { from, to: i, color: res.color, amount: res.amount, t0: now }
  Sound.play('pour')
  const settle = calm() ? 0 : POUR_MS * 0.75
  if (res.done) {
    corks.set(i, now + settle)
    setTimeout(() => {
      Sound.play('done')
      popBadge(canvas.parentElement, t('✨ 한 관 완성!'), { tone: 'gold' })
    }, settle)
    const doneCount = game.tubes.filter((_, idx) => tubeDone(game, idx)).length
    shell.setTempo((shell.isEasy() ? 0.84 : 1) * Math.min(1.16, 1 + doneCount * 0.02))
    const r = rects[i]
    // 전문가 모드: 색마다 처음 다 채울 때 시간을 더 준다
    let text = '✓'
    if (timed() && !bonused.has(res.color)) {
      bonused.add(res.color)
      const plus = bonusSeconds(game.level)
      bonusMs += plus * 1000
      text = t('+{s}초', { s: plus.toFixed(1) })
    }
    fx.push({ kind: 'text', t0: now + settle, dur: 900, x: r.x + r.w / 2, y: r.y - unit * 0.9, text }) // 마개 위로
  }
  if (game.won) win(now + settle)
  else {
    stuck = !hasMove(game)
    say(stuck ? t('더 부을 곳이 없어요. 되돌리거나 관을 더하세요') : t('{n}칸 부었어요', { n: res.amount }))
  }
  showBar()
  save()
  dirty = true
}

function lift(i, now) {
  sel = i
  selAt = now
  Sound.play('pick')
  say(t('{n}번 관을 들었어요. 부을 관을 고르세요', { n: i + 1 }))
  dirty = true
}

function shake(i, now) {
  shakes.set(i, now)
  shakeEl(canvas)
  Sound.play('bad')
  if (Sound.on) navigator.vibrate?.(30)
  say(tubeDone(game, i) ? t('다 채운 관이에요') : game.tubes[i].length ? t('여기에는 부을 수 없어요') : t('빈 관이에요'))
  dirty = true
}

function doUndo() {
  if (!playing()) return
  finishAnim()
  const res = undo(game)
  if (!res) {
    if (game.history.length && game.undos <= 0) say(t('되돌리기를 다 썼어요'))
    return
  }
  sel = -1
  hintAt = null
  corks.delete(res.to)
  stuck = !hasMove(game)
  Sound.play('undo')
  say(t('한 수 되돌렸어요. 되돌리기 {n}번 남음', { n: game.undos }))
  showBar()
  save()
  dirty = true
}

function doAdd() {
  if (!playing() || !addTube(game)) return
  finishAnim()
  sel = -1
  hintAt = null
  stuck = false
  layout()
  Sound.play('add')
  say(t('빈 관을 하나 더 놓았어요'))
  showBar()
  save()
}

function doHint() {
  if (!playing()) return
  if (game.maxHints === 0) return say(t('이 단계는 힌트가 없어요'))
  finishAnim()
  const res = useHint(game)
  if (!res) return
  const now = performance.now()
  if (res.stuck) {
    const text = res.aborted ? t('길을 못 찾았어요') : t('이대로는 안 풀려요')
    fx.push({ kind: 'banner', t0: now, dur: 1800, text, sub: game.extra > 0 ? t('되돌리거나 관을 더해 보세요') : t('되돌려 보세요') })
    say(t('{text}. 되돌려 보세요 (힌트는 줄지 않았어요)', { text }))
    dirty = true
    return
  }
  sel = -1
  hintAt = { ...res, t0: now }
  Sound.play('hint')
  say(t('{from}번 관을 {to}번 관에 부어 보세요', { from: res.from + 1, to: res.to + 1 }))
  showBar()
  save()
  dirty = true
}

function win(at) {
  // 1단계부터 이어 온 판이면 순위에 올린다 (처음 한 번만 이니셜을 묻고, 그 뒤로는 같은 이니셜 기록을 고쳐 쓴다)
  const ranked = runs[mode].win(game.level)
  if (ranked) hall.offer(LEAGUE[mode], ranked, { repeat: true })
  const best = store.read(BEST_KEYS[mode], 0)
  if (!(best >= game.level)) store.write(BEST_KEYS[mode], game.level)
  endAt = at
  sel = -1
  stuck = false
  pauseTimer(clock, performance.now()) // 통과 화면에 남은 시간을 그대로 보여 준다
  logEvent('clear')
  const perfect = game.hints === game.maxHints && game.added === 0 && game.undos === game.maxUndos
  fx.push({ kind: 'banner', t0: at + 150, dur: 1300, text: perfect ? t('완벽해요!') : t('통과!') })
  setTimeout(() => {
    Sound.play('clear')
    celebrate(confetti, { duration: perfect ? 2200 : 1500 })
  }, Math.max(0, at - performance.now()) + 180)
  say(t('{n}단계 통과! {moves}번 부었어요. 화면을 누르면 다음 단계', { n: game.level, moves: game.moves }))
}

// 전문가 모드에서 시간이 다 됐다
function lose(now) {
  endAt = now
  runs[mode].stop()
  sel = -1
  anim = null
  hintAt = null
  stuck = false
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
  if (now.extra !== before.extra) changes.push(now.extra ? t('관 더하기 {n}번', { n: now.extra }) : t('관 더하기 없음'))
  if (now.undos !== before.undos) changes.push(t('되돌리기 {n}번', { n: now.undos }))
  if (now.hints !== before.hints) changes.push(now.hints ? t('힌트 {n}번', { n: now.hints }) : t('힌트 없음'))
  if (before.tries > 1 && now.tries > before.tries) changes.push(t('더 엉킨 판'))
  if (changes.length) return changes.join(' · ')
  if (now.hidden && !before.hidden) return t('맨 위 칸만 보여요')
  if (now.colors !== before.colors) return t('색이 {n}가지예요', { n: now.colors })
  return ''
}

// 단계가 열리면 가운데에 잠깐 알린다 - 가린 판이거나 규칙이 바뀌는 단계만
function announce() {
  if (!started) return // 전문가 모드는 '눌러서 시작' 뒤에 알린다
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

// 전문가 모드 시작 전이면 "… 화면을 누르면 시작" 을 붙인다
const tapToStart = (text) => (started ? text : `${text}. ${t('화면을 누르면 시작')}`)
// "전문가 12단계. 화면을 누르면 시작" 처럼 지금 단계를 읽어 준다
const sayLevel = () => say(tapToStart(`${modeTag()}${t('{n}단계', { n: game.level })}`))

// 새 판을 연다. 전문가 모드는 '눌러서 시작' 화면부터 (알림 글자가 판을 가리는 동안 시간이 흐르지 않게)
function start(next) {
  game = next
  share.hide()
  queueMicrotask(() => runs[mode].open(game.level, !trial)) // 아래 save() 가 체험 판(trial)을 풀 수 있어 그 뒤에 연다
  started = !timed()
  clock = createTimer()
  bonusMs = 0
  bonused = new Set()
  sel = -1
  cursor = -1
  anim = null
  shakes = new Map()
  corks = new Map()
  for (let i = 0; i < game.tubes.length; i++) if (tubeDone(game, i)) corks.set(i, 0)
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
  // 다음 단계 판은 화면이 쉬는 동안 미리 만들어 둔다 (단계를 넘길 때 멈칫하지 않게)
  const level = game.level + 1
  ;(window.requestIdleCallback ?? setTimeout)(() => prepare(level))
}

// 다 푼 판은 다음 단계로 저장한다 (창을 닫았다 와도 그 자리에서).
// 전문가 모드는 하던 판을 저장하지 않고 단계만 남긴다 (새로 고침으로 시간을 버는 꼼수를 막는다)
function save() {
  if (trial) {
    if ((game.won ? game.level + 1 : game.level) <= savedLevel) return
    trial = false // 원래 하던 단계를 넘어섰다 - 이제부터는 저장한다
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
  askBox.hidden = true // 다른 모드에서 띄운 창이 남지 않게 (이 모드에서 물을 게 있으면 아래에서 다시 띄운다)
  if (askResume()) return
  sayLevel()
}

function showMode() {
  for (const [m, btn] of Object.entries(modeBtns)) btn.setAttribute('aria-pressed', String(m === mode))
  clockBox.hidden = !timed()
  shownClock = ''
}

// 남은 시간 (ms). 시작 전에는 제한 시간 그대로, 끝난 판은 멈춘 그때 그대로
const timeLeft = (now) => Math.max(0, stageLimit(game.level) * 1000 + bonusMs - timerMs(clock, now))
function showClock(now) {
  if (!timed()) return
  const left = timeLeft(now) / 1000
  const text = left < 10 ? left.toFixed(1) : String(Math.ceil(left))
  if (text === shownClock) return
  shownClock = text
  clockBox.textContent = t('⏱ {s}초', { s: text })
  clockBox.classList.toggle('low', left < 10 && started && !game.won)
}
// 탭을 가리면 시계를 멈추고, 돌아오면 이어서 잰다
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
  fx = [] // 판 위 알림 글자는 고른 뒤에 띄운다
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

/* ---------- 버튼·자판 ---------- */

canvas.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return
  const [x, y] = toLogical(e)
  tapTube(tubeAt(x, y))
})

againBtn.addEventListener('click', () => {
  if (asking()) return
  const now = performance.now()
  // 몇 수 둔 판은 한 번 더 눌러야 처음부터 (잘못 눌러 판을 날리지 않게)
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
marksBtn.addEventListener('click', () => {
  marks = !marks
  store.write(MARKS_KEY, marks)
  showBar()
  dirty = true
})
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
  const n = game.tubes.length
  const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: perRow, ArrowUp: -perRow }[e.code]
  if (step && playing()) {
    e.preventDefault() // 화면이 밀리지 않게
    cursor = cursor === -1 ? Math.max(0, sel) : (((cursor + step) % n) + n) % n
    say(game.tubes[cursor].length ? t('{n}번 관', { n: cursor + 1 }) : t('{n}번 관, 비었어요', { n: cursor + 1 }))
    dirty = true
    return
  }
  if (e.code === 'Escape') {
    sel = -1
    dirty = true
  }
  if ((e.code === 'Enter' || e.code === 'Space') && !onControl) {
    e.preventDefault()
    if (proceed()) return
    if (cursor === -1) cursor = 0
    tapTube(cursor)
  }
})

function showBar() {
  levelBox.textContent = [t('{n}단계', { n: game.level }), game.hidden && t('가린 판')].filter(Boolean).join(' · ')
  movesBox.textContent = t('{n}번', { n: game.moves })
  undoBtn.textContent = t('되돌리기 {n}', { n: game.undos })
  const off = !started || game.won || game.over
  undoBtn.disabled = off || game.undos <= 0 || !game.history.length
  addBtn.textContent = t('관 더하기 {n}', { n: game.extra })
  addBtn.disabled = off || game.extra <= 0
  hintBtn.textContent = t('힌트 {n}', { n: game.hints })
  hintBtn.disabled = off || game.hints <= 0
  marksBtn.setAttribute('aria-pressed', String(marks))
}

const say = (text) => {
  statusBox.textContent = text
}

/* ---------- 그리기 ---------- */

let dpr = 0
function resize() {
  const next = Math.min(window.devicePixelRatio || 1, 2) // 다른 게임과 같은 상한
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

// 시험관 모양 (0, 0 이 입구 왼쪽, 바닥은 둥글다)
function glassPath(w, h) {
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(0, h - w / 2)
  ctx.arc(w / 2, h - w / 2, w / 2, Math.PI, 0, true)
  ctx.lineTo(w, 0)
}

const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
const clamp01 = (t) => Math.max(0, Math.min(1, t))

// 색마다 다른 무늬 (색이 헷갈리는 사람을 위해). (x, y) 가운데, s 크기
function drawMark(c, x, y, s) {
  ctx.fillStyle = BRIGHT[c] ? 'rgba(40, 30, 20, 0.55)' : 'rgba(255, 255, 255, 0.8)'
  ctx.strokeStyle = ctx.fillStyle
  ctx.lineWidth = Math.max(1.5, s * 0.22)
  ctx.lineCap = 'round'
  ctx.beginPath()
  const poly = (pts) => {
    ctx.moveTo(x + pts[0][0] * s, y + pts[0][1] * s)
    for (const [px, py] of pts.slice(1)) ctx.lineTo(x + px * s, y + py * s)
    ctx.closePath()
    ctx.fill()
  }
  switch (c) {
    case 0: ctx.arc(x, y, s * 0.55, 0, Math.PI * 2); ctx.fill(); break // 동그라미
    case 1: poly([[0, -0.65], [0.65, 0.5], [-0.65, 0.5]]); break // 세모
    case 2: poly([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]); break // 네모
    case 3: poly([[0, -0.7], [0.6, 0], [0, 0.7], [-0.6, 0]]); break // 마름모
    case 4: ctx.moveTo(x - s * 0.6, y); ctx.lineTo(x + s * 0.6, y); ctx.moveTo(x, y - s * 0.6); ctx.lineTo(x, y + s * 0.6); ctx.stroke(); break // 더하기
    case 5: ctx.moveTo(x - s * 0.5, y - s * 0.5); ctx.lineTo(x + s * 0.5, y + s * 0.5); ctx.moveTo(x + s * 0.5, y - s * 0.5); ctx.lineTo(x - s * 0.5, y + s * 0.5); ctx.stroke(); break // 곱하기
    case 6: ctx.arc(x, y, s * 0.5, 0, Math.PI * 2); ctx.stroke(); break // 고리
    case 7: poly([[0, -0.7], [0.2, -0.2], [0.68, -0.2], [0.3, 0.12], [0.45, 0.62], [0, 0.32], [-0.45, 0.62], [-0.3, 0.12], [-0.68, -0.2], [-0.2, -0.2]]); break // 별
    case 8: poly([[0, 0.65], [0.65, -0.5], [-0.65, -0.5]]); break // 뒤집은 세모
    case 9: ctx.arc(x - s * 0.35, y, s * 0.26, 0, Math.PI * 2); ctx.arc(x + s * 0.35, y, s * 0.26, 0, Math.PI * 2); ctx.fill(); break // 점 둘
    case 10: ctx.moveTo(x - s * 0.6, y); ctx.lineTo(x + s * 0.6, y); ctx.stroke(); break // 빼기
    default: ctx.moveTo(x - s * 0.6, y - s * 0.3); ctx.lineTo(x + s * 0.6, y - s * 0.3); ctx.moveTo(x - s * 0.6, y + s * 0.3); ctx.lineTo(x + s * 0.6, y + s * 0.3); ctx.stroke() // 같음표
  }
}

/**
 * 관 하나를 (0, 0) 기준으로 그린다. units 는 바닥부터의 색, extra 는 그 위에 얹힌 물감 { color, amount(칸, 소수 가능) },
 * hide 는 바닥에서 가린 칸 수
 */
function drawTube(w, h, units, extra, hide) {
  // 유리 안쪽
  glassPath(w, h)
  ctx.fillStyle = LOOK.glassFill
  ctx.fill()
  // 물감 (유리 모양으로 자른다)
  ctx.save()
  glassPath(w, h)
  ctx.clip()
  const bottom = h
  units.forEach((c, k) => {
    const y = bottom - (k + 1) * unit
    const hiddenUnit = k < hide
    ctx.fillStyle = hiddenUnit ? LOOK.hidden : COLORS[c]
    ctx.fillRect(-1, y - 0.5, w + 2, unit + (k === 0 ? w : 1)) // 바닥 칸은 둥근 바닥까지
    if (hiddenUnit) {
      ctx.fillStyle = LOOK.hiddenInk
      ctx.font = `700 ${Math.round(unit * 0.42)}px ${FONT}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('?', w / 2, y + unit / 2 + 1)
    } else if (marks) drawMark(c, w / 2, y + unit / 2, Math.min(w, unit) * 0.28)
  })
  if (extra && extra.amount > 0.001) {
    const base = units.length
    const y = bottom - (base + extra.amount) * unit
    ctx.fillStyle = COLORS[extra.color]
    ctx.fillRect(-1, y, w + 2, extra.amount * unit + (base === 0 ? w : 0.5))
    if (marks && extra.amount > 0.6) for (let k = 0; k < Math.floor(extra.amount); k++) drawMark(extra.color, w / 2, bottom - (base + k + 0.5) * unit, Math.min(w, unit) * 0.28)
  }
  // 칸 사이 가는 금 (같은 색끼리는 긋지 않는다)
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.12)'
  ctx.lineWidth = 1
  for (let k = 1; k < units.length; k++) {
    if (units[k] === units[k - 1] && k >= hide) continue
    ctx.beginPath()
    ctx.moveTo(0, bottom - k * unit)
    ctx.lineTo(w, bottom - k * unit)
    ctx.stroke()
  }
  // 유리 빛
  ctx.fillStyle = LOOK.shine
  ctx.fillRect(w * 0.16, unit * 0.3, Math.max(2, w * 0.1), h - unit * 0.3 - w * 0.55)
  ctx.restore()
  // 유리 테두리와 입구 테
  glassPath(w, h)
  ctx.strokeStyle = LOOK.glass
  ctx.lineWidth = 2
  ctx.stroke()
  roundRect(-3, -3, w + 6, 5, 2.5)
  ctx.fillStyle = LOOK.glass
  ctx.fill()
}

function drawBoard(now) {
  const pouring = anim && now - anim.t0 < POUR_MS ? anim : null
  rects.forEach((r, i) => {
    if (pouring && i === pouring.from) return // 붓는 관은 맨 위에 따로 그린다
    let units = game.tubes[i]
    let extra = null
    if (pouring && i === pouring.to) {
      const q = clamp01(((now - pouring.t0) / POUR_MS - 0.25) / 0.5)
      units = units.slice(0, units.length - pouring.amount)
      extra = { color: pouring.color, amount: pouring.amount * q }
    }
    let x = r.x
    let y = r.y
    if (i === sel) y -= unit * 0.7 * ease((now - selAt) / LIFT_MS)
    const sh = shakes.get(i)
    if (sh !== undefined) {
      const p = (now - sh) / SHAKE_MS
      if (p < 1) x += Math.sin(p * Math.PI * 6) * 5 * (1 - p)
    }
    ctx.save()
    ctx.translate(x, y)
    // 힌트: 부을 관과 받을 관이 금빛으로
    const hinting = hintAt && now - hintAt.t0 < HINT_MS && (i === hintAt.from || i === hintAt.to)
    if (hinting) {
      const pulse = 0.5 + 0.5 * Math.sin(((now - hintAt.t0) / 260) * Math.PI)
      glassPath(r.w, r.h)
      ctx.strokeStyle = LOOK.glow
      ctx.lineWidth = 6 + pulse * 4
      ctx.stroke()
    }
    drawTube(r.w, r.h, units, extra, game.hide[i])
    if (hinting && i === hintAt.to) {
      // 받을 관 위에 아래를 가리키는 세모
      const bob = Math.sin(((now - hintAt.t0) / 300) * Math.PI) * 3
      ctx.beginPath()
      ctx.moveTo(r.w / 2, -8 + bob)
      ctx.lineTo(r.w / 2 - 8, -20 + bob)
      ctx.lineTo(r.w / 2 + 8, -20 + bob)
      ctx.closePath()
      ctx.fillStyle = LOOK.gold
      ctx.fill()
    }
    // 끝난 관: 마개가 내려앉는다
    const cork = corks.get(i)
    if (cork !== undefined && tubeDone(game, i) && now >= cork) {
      const p = ease((now - cork) / 260)
      roundRect(r.w * 0.12, -unit * 0.42 - (1 - p) * 14, r.w * 0.76, unit * 0.42, 4)
      ctx.globalAlpha = p
      ctx.fillStyle = LOOK.cork
      ctx.fill()
      ctx.globalAlpha = 1
    }
    // 자판으로 고른 관: 아래 밑줄
    if (i === cursor && document.activeElement === canvas) {
      roundRect(0, r.h + 8, r.w, 4, 2)
      ctx.fillStyle = LOOK.ink
      ctx.fill()
    }
    ctx.restore()
  })
  if (pouring) drawPouring(now, pouring)
}

// 붓는 관: 받을 관 입구 위로 가서 기울이고, 물감이 줄줄 흐른 뒤 돌아온다
function drawPouring(now, a) {
  const p = (now - a.t0) / POUR_MS
  const go = ease(p / 0.25) * (1 - ease((p - 0.8) / 0.2))
  const q = clamp01((p - 0.25) / 0.5)
  const src = rects[a.from]
  const dst = rects[a.to]
  const side = dst.x >= src.x ? 1 : -1 // 받을 관이 오른쪽이면 오른쪽으로 기울인다
  // 기울이는 쪽 입구 모서리를 받을 관 입구 위로 가져간다
  const lipX = side > 0 ? src.w : 0
  const homeX = src.x + lipX
  const homeY = src.y
  const aimX = dst.x + dst.w / 2 - side * 2
  const aimY = dst.y - unit * 0.9
  const px = homeX + (aimX - homeX) * go
  const py = homeY + (aimY - homeY) * go
  // 흐르는 물감 줄기
  if (q > 0 && q < 1) {
    const level = dst.y + dst.h - (game.tubes[a.to].length - a.amount + a.amount * q) * unit
    ctx.strokeStyle = COLORS[a.color]
    ctx.lineWidth = Math.max(3, dst.w * 0.16)
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(px, py)
    ctx.lineTo(dst.x + dst.w / 2, level)
    ctx.stroke()
  }
  ctx.save()
  ctx.translate(px, py)
  ctx.rotate(side * TILT * go)
  ctx.translate(-lipX, 0)
  drawTube(src.w, src.h, game.tubes[a.from], { color: a.color, amount: a.amount * (1 - q) }, game.hide[a.from])
  ctx.restore()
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
      // 가운데 큰 글자: 커지며 나타났다 흐려진다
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

// 판을 덮는 화면 (시작 전·통과·시간 끝): 큰 제목, 작은 설명, 누르라는 글자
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

// 통과·시간 끝 화면
function drawEnd(now) {
  const since = now - endAt
  // 통과는 마지막 관이 채워지는 걸 먼저 보여 준다. 시간 끝은 바로
  const fade = clamp01((since - (game.won ? END_MS : 300)) / 250)
  if (fade <= 0) return
  const ready = since > END_MS
  if (game.over) return cover(fade, t('시간이 다 됐어요'), t('같은 판을 처음부터 다시 합니다'), ready && t('눌러서 다시'), LOOK.soft)
  cover(fade, t('{n}단계 통과', { n: game.level }), clearNote(now), ready && t('눌러서 다음 단계 →'), LOOK.gold)
}

// 통과 화면·공유 카드의 한 줄: "41번 부어서 · 도움 없이", 전문가는 앞에 "62.4초 남기고"
function clearNote(now) {
  const used = { undos: game.maxUndos - game.undos, hints: game.maxHints - game.hints }
  const helped = [used.undos && t('되돌리기 {n}', { n: used.undos }), game.added && t('관 더하기'), used.hints && t('힌트 {n}', { n: used.hints })].filter(Boolean)
  const note = [t('{n}번 부어서', { n: game.moves }), ...(helped.length ? helped : [t('도움 없이')])].join(' · ')
  return timed() ? `${t('{s}초 남기고', { s: (timeLeft(now) / 1000).toFixed(1) })} · ${note}` : note
}

// 공유 카드에 넣을 판: 덮개·글자 없이 다 채운 판만, 늘 밝은 색으로 (카드가 밝은 바탕이라)
function boardShot() {
  // 관이 있는 곳만 잘라 낸다 (판 둘레 빈 곳이 크면 카드에서 관이 작아진다). 위는 마개 자리까지
  const pad = 16
  const x0 = Math.max(0, Math.min(...rects.map((r) => r.x)) - pad)
  const y0 = Math.max(0, Math.min(...rects.map((r) => r.y)) - unit * 0.6 - pad)
  const x1 = Math.min(W, Math.max(...rects.map((r) => r.x + r.w)) + pad)
  const y1 = Math.min(H, Math.max(...rects.map((r) => r.y + r.h)) + pad)
  const cv = document.createElement('canvas')
  cv.width = Math.round((x1 - x0) * 2)
  cv.height = Math.round((y1 - y0) * 2)
  const keep = [ctx, LOOK, sel, cursor, hintAt]
  try {
    ctx = cv.getContext('2d')
    ctx.setTransform(2, 0, 0, 2, -x0 * 2, -y0 * 2)
    LOOK = LIGHT
    sel = cursor = -1
    hintAt = null
    ctx.fillStyle = '#fffdf8'
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0)
    drawBoard(performance.now() + 60000) // 움직임이 다 끝난 때로
  } finally {
    ;[ctx, LOOK, sel, cursor, hintAt] = keep // 그리다 실패해도 게임 화면은 원래 캔버스로
  }
  return cv
}

function draw(now) {
  ctx.clearRect(0, 0, W, H)
  if (!started) {
    // 전문가 모드 시작 전: 판을 가리고 몇 초인지 알려 준다 (미리 보고 수를 짜 두지 못하게)
    const sub = news(game.level)
    const rules = [t('색 {n}가지', { n: game.colors }), t('{s}초 안에', { s: stageLimit(game.level) }), game.hidden && t('가린 판')]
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
  else if (stuck) pill(t('부을 곳이 없어요 · 되돌리기나 관 더하기'), H - 36)
  else if (game.moves === 0 && game.level === 1 && sel === -1) pill(t('관을 누르고, 부을 관을 누르세요'), H - 36)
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
  if (anim && now - anim.t0 >= POUR_MS) anim = null
  if (fx.length) fx = fx.filter((f) => now - f.t0 < f.dur)
  for (const [i, t0] of shakes) if (now - t0 >= SHAKE_MS) shakes.delete(i)
  const hinting = hintAt && now - hintAt.t0 < HINT_MS
  if (hintAt && !hinting) hintAt = null
  const lifting = sel !== -1 && now - selAt < LIFT_MS
  const corking = [...corks.values()].some((t) => now >= t - 400 && now - t < 300)
  const ending = (game.won || game.over) && now - endAt < END_MS + 300
  // 움직이는 게 있으면 매번, 없으면 바뀐 때만 그린다. 움직임이 막 끝난 프레임도 한 번 더 그린다
  const moving = !!anim || fx.length > 0 || shakes.size > 0 || hinting || lifting || corking || ending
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
