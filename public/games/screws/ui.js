// 봄날 나사 풀기 - 화면·입력·소리 (규칙은 logic.js)
//
// 메인 모드는 90초: 1단계부터 전체 90초 카운트다운(js/ninety.js) 안에 단계를 이어 풀고,
// 점수(부분 진행 포함)로 90초 리그 순위를 겨룬다. 기존 보통 모드는 연습(순위 제외)으로 남는다.
// 연습 단계와 하던 판, 최고 기록, 무늬 설정은 이 브라우저(localStorage)에만 남는다.
import { track, store } from '../../js/browser.js'
import { createSound, bindSoundButton, FANFARE, GO, TIME_UP } from '../../js/sound.js'
import { celebrate, calm } from '../../js/celebrate.js'
import { createShare } from '../../js/share.js'
import { createHall } from '../../js/scores.js'
import { createShell } from '../../js/shell.js'
import { shakeEl } from '../../js/fx.js'
import { makeT, num } from '../../js/lang.js'
import * as dicts from './strings.js'
import { createNinety, startNinety, pauseNinety, remainingMs, mountNinetyBar } from '../../js/ninety.js'
import {
  PER_BOX, BOXES, R, FW, FH, MAX_LEVEL, levelSpec, levelSpec90, createGame, createGame90, restart, restart90,
  unscrew, undo, addSlot, covered, placed, swingRoom, warm, warm90, decided, autoPick,
  SLOTS_MAX, SLOTS_START, SLOT_EVERY, snapshot, freshSnapshot, restore,
  SCORE90, progress90, clearBonus90, total90,
} from './logic.js'

// 연습(기존 보통) 모드만 단계를 이어 간다. 90초 모드는 늘 1단계부터 새로 시작한다
const SAVE_KEY = 'bomnal-screws-save-v1'
// 연습에서 깬 가장 높은 단계 - 1단계부터 다시 해도 남는다
const BEST_KEY = 'bomnal-screws-best-v1'
// 90초 최고 점수 (이 브라우저)
const BEST90_KEY = 'bomnal-screws-90-best-v1'
// 연습 받침 더하기는 단계마다 주지 않고 모아 둔다 (SLOT_EVERY 단계마다 하나, SLOTS_MAX 개까지)
const SLOT_KEY = 'bomnal-screws-slots-v1'
const MODE_KEY = 'bomnal-screws-mode-v1'
const SOUND_KEY = 'bomnal-screws-sound-v1'
const MARKS_KEY = 'bomnal-screws-marks-v1'
const END_MS = 900 // 통과하고 이만큼 지나면 통과 화면이 뜨고, 그때부터 눌러서 넘어간다
const AGAIN_MS = 2500 // 하던 판에서 '다시'를 한 번 누르면 이만큼 기다리며 한 번 더 누르길 받는다
const SPIN_MS = 110 // 나사가 제자리에서 돌며 빠지는 시간
const FLY_MS = 230 // 빠진 나사가 공구함·받침으로 날아가는 시간
const SWAP_MS = 320 // 다 찬 공구함이 나가고 새 공구함이 들어오는 시간
const FALL_MS = 650 // 나사가 다 빠진 판이 떨어지는 시간
const SHAKE_MS = 320
const AUTO_MS = 380 // 끝이 정해지면 남은 나사를 이 간격으로 알아서 뺀다
const GRAV = 2400 // 판이 떨어지는 빠르기 (px/s²)
const SWING_MS = 1700 // 걸리지 않고 매달린 판이 흔들리다 멈추는 시간
const BOUNCE_MS = 420 // 걸린 판이 튕겼다 멈추는 시간

// 화면 배치 (논리 좌표 - 캔버스 360×560. 실제 크기는 CSS 가 정한다)
const W = 360
const H = 560
const BOX_Y = 12 // 공구함 줄
const BOX_W = 118
const BOX_H = 52
const BOX_X = [16, 146]
const TRAY_Y = 98 // 받침 줄 가운데
const SLOT_GAP = 46
const FX = (W - FW) / 2 // 판 자리 (logic.js 의 판 좌표를 이만큼 옮겨 그린다)
const FY = 132

// 나사 8색 - 테라코타·짙은 초록(봄날웍스 브랜드)을 첫 색으로, 나머지는 저채도로 맞춘다
const COLORS = ['#C46A4A', '#2F4A3C', '#B9974F', '#5B7A99', '#7D6B91', '#B76E79', '#4E7E7A', '#7A4E32']
const BRIGHT = COLORS.map((hex) => {
  const v = parseInt(hex.slice(1), 16)
  return ((v >> 16) & 255) * 0.299 + ((v >> 8) & 255) * 0.587 + (v & 255) * 0.114 > 150
})
const FONT = 'Pretendard, "Malgun Gothic", sans-serif'

// 판 색 6가지 (비치는 판 - 아래 나사가 흐리게 보인다)
const LIGHT = {
  plates: ['#e8cdb8', '#cbd8c6', '#c9d2de', '#e9ddb8', '#d8cce0', '#e5c9c9'], plateAlpha: 0.8, plateEdge: 'rgba(60, 45, 35, 0.35)',
  hole: 'rgba(60, 45, 35, 0.45)', box: '#efe4cf', boxEdge: '#cbb89a', slot: 'rgba(60, 45, 35, 0.16)', tray: '#e9dfcd',
  ink: '#3a322c', soft: '#6b5f55', shade: 'rgba(250, 243, 227, 0.94)', gold: '#b85c38', line: '#cfc2ad', socket: 'rgba(30, 20, 15, 0.55)',
}
const DARK = {
  plates: ['#6e4a38', '#3c5a48', '#43536e', '#6b5d38', '#57496b', '#6e4750'], plateAlpha: 0.78, plateEdge: 'rgba(255, 245, 230, 0.25)',
  hole: 'rgba(0, 0, 0, 0.5)', box: '#3a322c', boxEdge: '#5a4e44', slot: 'rgba(255, 245, 230, 0.12)', tray: '#2c2621',
  ink: '#ede6da', soft: '#b5a99a', shade: 'rgba(30, 26, 22, 0.92)', gold: '#d89a7a', line: '#4a4038', socket: 'rgba(0, 0, 0, 0.55)',
}
// 어둡게/밝게 단추(js/theme.js)가 <html> 에 dark 를 붙이고 뗀다
const isDark = () => document.documentElement.classList.contains('dark')
let LOOK = isDark() ? DARK : LIGHT

const TUNES = {
  twist: [[660, 0.03, 0], [880, 0.04, 40]],
  tray: [[440, 0.05, 0]],
  bad: [[160, 0.09, 0], [120, 0.1, 70]],
  box: [[784, 0.07, 0], [988, 0.07, 70], [1319, 0.12, 140]],
  plate: [[220, 0.08, 0], [165, 0.1, 60]],
  undo: [[523, 0.05, 0], [392, 0.07, 60]],
  add: [[392, 0.06, 0], [523, 0.09, 70]],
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
const leftBox = $('#left')
const againBtn = $('#again')
const soundBtn = $('#sound')
const undoBtn = $('#undo')
const addBtn = $('#add')
const marksBtn = $('#marks')
const statusBox = $('#status')
const askBox = $('#ask')
const askContinue = $('#ask-continue')
const askRestart = $('#ask-restart')
const modeBtns = { '90s': $('#mode-90'), practice: $('#mode-practice') }
const ninetyBox = $('#ninety')
const ninetyBar = mountNinetyBar(ninetyBox)

const Sound = createSound(SOUND_KEY, TUNES)
const share = createShare({ wrap: canvas.parentElement, game: t('봄날 나사 풀기'), path: '/games/screws/' })
// 명예의 전당: 90초 리그('90s' 판)만 쓴다. 연습은 순위 제외, 여유모드(+35% 시간)도 글로벌 순위 제외 (scores.js)
const hall = createHall('screws')
// 90초 한 판 상태. banked: 통과 단계에서 확정된 점수, penalties: 도움 벌점 합(양수),
// easy: 여유모드로 시작했거나 도중에 켰으면 true (글로벌 순위 제외), extended: 시간을 늘려 받았는지
let run90 = null
let ninety = createNinety()
let started = false
// 메인 모드는 90초. 예전 보통·전문가로 저장돼 있던 사람은 90초부터 보고, 고른 모드는 기억한다
let mode = store.read(MODE_KEY, '90s') === 'practice' ? 'practice' : '90s'
const shell = createShell({
  gameId: 'screws',
  onAccessibilityChange: (state) => {
    // 도중에 여유모드를 켜면 남은 시간을 늘려 주되 그 판은 순위에서 뺀다.
    // 켰다 끄는 것으로 늘어난 시간을 순위 기록으로 만들 수는 없다 (run90.easy 가 남는다)
    if (!state.easyMode || mode !== '90s' || !started || !run90 || run90.finished || run90.extended) return
    ninety.durationMs = Math.round(ninety.durationMs * 1.35)
    run90.easy = true
    run90.extended = true
  },
})
let marks = store.read(MARKS_KEY, false) === true
const is90 = () => mode === '90s'
// 방문 통계 이벤트 - 90초 모드는 이름에 90 을 넣는다 (screws_90_start / screws_start …)
const logEvent = (name) => track(is90() ? `screws_90_${name}` : `screws_${name}`)

function loadPractice() {
  const saved = store.read(SAVE_KEY, null)
  return restore(saved) ?? createGame(saved?.level ?? 1)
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
const savedLevel = store.read(SAVE_KEY, null)?.level ?? 1
let trial = jumped && savedLevel > asked
let game = is90() ? createGame90(1) : jumped ? createGame(asked) : loadPractice()
const slots = () => Math.max(0, Math.min(SLOTS_MAX, Number(store.read(SLOT_KEY, SLOTS_START)) || 0))
// 체험(낮은 단계 링크)으로 할 때는 모아 둔 것을 바꾸지 않는다
const keepSlots = (n) => trial || store.write(SLOT_KEY, Math.max(0, Math.min(SLOTS_MAX, n)))
if (!is90()) game.extra = slots()

// 90초 시계: '눌러서 시작'으로 판을 가리고, 누른 때부터 잰다 (탭을 가리면 멈춘다)
let pendingNextAt = 0 // 90초: 단계 통과 뒤 다음 판으로 자동 진행할 때
let pendingRestartAt = 0 // 90초: 막혀서 같은 판을 다시 시작할 때 (시계는 계속 간다)
let finalScore = 0

// 움직임 (그림만 - 놀이 상태는 game 이 이미 바뀌어 있다)
let flights = [] // 날아가는 나사 { color, x0, y0, x1, y1, t0, dur, spin, gen?, at?, slot? }
let swaps = new Map() // 공구함 칸 → { old: { color }, t0 } 다 찬 공구함이 나가고 새 공구함이 들어온다
let holds = new Map() // 받침 칸 → { color, until } 공구함으로 옮겨 가기 전까지 받침에 그대로 보인다
let falling = [] // 떨어지는 판 { plate, t0, spin }
let autoAt = 0 // 남은 나사를 알아서 빼는 중이면 다음에 뺄 때 (0 이면 아님)
let motions = new Map() // 도는·내려앉는 판: 판 번호 → { kind, from, to, t0, ... } (화면에 그릴 자리만 바꾼다)
let shakes = [] // { kind: 'screw'|'tray', i, t0 }
let fx = [] // 지나가는 글자
let cursor = -1 // 자판으로 고른 나사
let endAt = 0
let againUntil = 0
let dirty = true
let wasMoving = false

/* ---------- 자리 ---------- */

const slotX = (s, n) => W / 2 + (s - (n - 1) / 2) * SLOT_GAP
const boxHole = (b, at) => ({ x: BOX_X[b] + BOX_W * ((at + 0.5) / PER_BOX), y: BOX_Y + BOX_H / 2 + 4 })
const screwXY = (i) => ({ x: FX + game.screws[i].x, y: FY + game.screws[i].y })

function toLogical(e) {
  const box = canvas.getBoundingClientRect()
  return [((e.clientX - box.left) / box.width) * W, ((e.clientY - box.top) / box.height) * H]
}

// 누른 자리의 나사: 뺄 수 있는 나사를 먼저, 없으면 가린 나사(흔들어 알려 준다)
function screwAt(x, y) {
  let free = -1
  let freeD = Infinity
  let hid = -1
  let hidD = Infinity
  game.screws.forEach((s, i) => {
    if (s.out) return
    const d = Math.hypot(FX + s.x - x, FY + s.y - y)
    if (d > R + 9) return
    if (!covered(game, i)) {
      if (d < freeD) [free, freeD] = [i, d]
    } else if (d < hidD) [hid, hidD] = [i, d]
  })
  return free >= 0 ? free : hid
}

/* ---------- 놀이 ---------- */

const asking = () => !askBox.hidden

// 남은 움직임을 바로 끝낸다 (빠르게 눌러도 다음 손을 기다리게 하지 않는다)
function finishAnim() {
  flights = []
  swaps = new Map()
  holds = new Map()
}

function proceed() {
  if (is90() && run90?.finished) {
    // 종료 화면이 뜨기 전 눌린 손(나사를 누르려던 것)으로 바로 새 판이 열리지 않게
    if (performance.now() - endAt > END_MS) newRun90()
    return true
  }
  if (game.won) {
    // 90초는 기다리지 않고 바로 다음 판으로 (자동 진행 전에 눌러도 같다)
    if (is90()) advance90()
    else if (performance.now() - endAt > END_MS) nextLevel()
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
  run90 = { banked: 0, penalties: 0, stagePerfect: true, easy: false, extended: false, finished: false }
  ninety = createNinety()
  finalScore = 0
  start(createGame90(1))
  say(t('90초 게임. 화면을 누르면 시작'))
}

// 다음 단계 판은 쉬는 틈에 미리 만든다 (넘어갈 때 기다리지 않게, 시계는 계속 가므로)
function warmNext90(stage) {
  setTimeout(() => (window.requestIdleCallback ?? setTimeout)(() => warm90(stage)), 600)
}

function begin() {
  started = true
  // 여유모드면 +35% 시간으로 시작하고, 그 판은 글로벌 순위에서 뺀다 (scores.js 정책)
  run90.easy = shell.isEasy()
  run90.extended = run90.easy
  ninety = createNinety(run90.easy ? Math.round(90000 * 1.35) : 90000)
  startNinety(ninety, performance.now())
  Sound.play('go')
  showBar()
  warmNext90(game.level + 1)
  say(t('시작! {s}초 동안 나사를 빼서 점수를 모으세요', { s: Math.round(ninety.durationMs / 1000) }))
  dirty = true
}

const playing = () => started && !game.won && !(is90() && run90?.finished) && !asking()
const score90Now = () => (run90 ? total90(run90.banked, run90.penalties, game.won ? null : game) : 0)

function tapScrew(i) {
  if (asking() || proceed()) return
  if (i < 0) return
  finishAnim()
  const now = performance.now()
  const res = unscrew(game, i)
  if (!res.ok) {
    if (res.why === 'covered') {
      shakes.push({ kind: 'screw', i, t0: now })
      say(t('위에 다른 판이 덮고 있어요'))
    } else if (res.why === 'full') {
      shakes.push({ kind: 'tray', t0: now })
      say(t('받침이 꽉 찼어요'))
    } else return
    Sound.play('bad')
    shakeEl(canvas)
    if (Sound.on) navigator.vibrate?.(30)
    dirty = true
    return
  }
  if (game.moves === 1 && (!is90() || game.level === 1)) logEvent('start')
  Sound.play('twist')
  play(res.events, screwXY(i), now)
  if (game.won) win(now + (calm() ? 0 : FLY_MS + SPIN_MS + 200))
  else if (!autoAt && decided(game)) {
    // 더 고를 것이 없으면 마지막은 알아서 뺀다
    autoAt = now + AUTO_MS
    say(t('이제 남은 나사는 알아서 빠져요'))
  } else if (game.stuck) stuckNow(now)
  else say(t('나사 {left}개 남음', { left: game.screws.filter((s) => !s.out).length }))
  showBar()
  save()
  dirty = true
}

// 막혔다. 되돌리기·받침 더하기로 풀 수 있으면 고르게 두고,
// 90초에서 풀 길이 없으면 같은 판을 다시 시작한다 (시계는 계속 간다)
const canRescue = () => (game.undos > 0 && game.history.length > 0) || (game.extra > 0 && game.added === 0)
function stuckNow(now) {
  if (is90() && !canRescue()) {
    pendingRestartAt = now + 900
    say(t('막혔어요. 같은 판을 처음부터 다시 합니다'))
  } else say(t('받침이 꽉 차서 더 뺄 나사가 없어요. 되돌리거나 받침을 더하세요'))
}

// 놀이 결과(events)를 움직임으로 바꾼다
function play(events, from, now) {
  const quick = calm()
  let landAt = now + SPIN_MS + FLY_MS // 나사가 내려앉는 때
  let swapAt = 0
  const n = game.tray.length
  for (const e of events) {
    if (e.kind === 'swing' || e.kind === 'drop') {
      if (!quick) startMotion(e, now + SPIN_MS)
    } else if (e.kind === 'plate') {
      if (!quick) falling.push({ plate: e.plate, t0: now + SPIN_MS, spin: (Math.random() - 0.5) * 1.6 })
      setTimeout(() => Sound.play('plate'), quick ? 0 : SPIN_MS + 80)
    } else if (e.kind === 'box') {
      const to = boxHole(e.box, e.at)
      flights.push({ color: e.color, x0: from.x, y0: from.y, x1: to.x, y1: to.y, t0: now, dur: SPIN_MS + FLY_MS, spin: true, gen: e.gen, at: e.at })
    } else if (e.kind === 'tray') {
      flights.push({ color: e.color, x0: from.x, y0: from.y, x1: slotX(e.slot, n), y1: TRAY_Y, t0: now, dur: SPIN_MS + FLY_MS, spin: true, slot: e.slot })
      setTimeout(() => Sound.play('tray'), quick ? 0 : SPIN_MS + FLY_MS)
    } else if (e.kind === 'done') {
      swapAt = Math.max(landAt, swapAt) + 60
      swaps.set(e.box, { old: { color: e.color, gen: e.gen }, t0: swapAt })
      setTimeout(() => Sound.play('box'), quick ? 0 : swapAt - now)
      // 공구함이 닫히면 종이 비행기 스탬프가 찍힌다 (drawBoxes). 90초에서는 시간 대신 점수를 더한다
      if (is90()) {
        const at = boxHole(e.box, 1)
        fx.push({ kind: 'text', t0: swapAt, dur: 900, x: at.x, y: at.y + 34, text: t('+{n}점', { n: SCORE90.box }) })
      }
      landAt = swapAt + SWAP_MS
    } else if (e.kind === 'pull') {
      const to = boxHole(e.box, e.at)
      holds.set(e.slot, { color: e.color, until: landAt })
      flights.push({ color: e.color, x0: slotX(e.slot, n), y0: TRAY_Y, x1: to.x, y1: to.y, t0: landAt, dur: FLY_MS, spin: false, gen: e.gen, at: e.at })
    }
  }
  if (quick) finishAnim()
}

// 판이 지금 그려지는 자리 { turn, dy }
function poseOf(k, now) {
  const p = game.plates[k]
  const m = motions.get(k)
  if (!m || now >= m.t0 + m.dur) return { turn: p.turn, dy: p.dy }
  const t = Math.max(0, now - m.t0) / 1000
  if (m.kind === 'drop') return { turn: p.turn, dy: m.from + dropOff(m, t) }
  return { turn: m.from + swingOff(m, t), dy: p.dy }
}

function startMotion(e, t0) {
  const now = performance.now()
  // 아직 움직이는 판이면 지금 보이는 자리에서 이어 간다
  const cur = motions.has(e.plate) ? poseOf(e.plate, now) : null
  const from = cur ? (e.kind === 'drop' ? cur.dy : cur.turn) : e.from
  const span = e.to - from
  if (Math.abs(span) < 1e-4) return
  if (e.kind === 'drop') {
    const fall = Math.sqrt((2 * Math.abs(span)) / GRAV) // 초
    motions.set(e.plate, { kind: 'drop', from, to: e.to, t0, fall, dur: fall * 1000 + BOUNCE_MS })
    setTimeout(() => Sound.play('tray'), fall * 1000 + (t0 - now))
    return
  }
  const p = game.plates[e.plate]
  const arm = Math.max(30, Math.hypot(p.x - p.pvx, p.y - p.pvy))
  const w = Math.sqrt(GRAV / arm) // 흔들이 각속도 (rad/s)
  if (e.free) {
    // 걸리지 않고 매달린다: 쉬는 각을 지나쳐 반대쪽으로 갔다가 줄어들며 멈춘다.
    // 지나치는 쪽에 나사가 있으면 그 앞에서 튕겨 돌아온다
    const dir = Math.sign(span)
    const room = swingRoom(game, e.plate, e.to, dir, Math.abs(span))
    motions.set(e.plate, { kind: 'swing', free: true, from, to: e.to, t0, w, dir, room, dur: SWING_MS })
    return
  }
  // 나사에 걸린다: 쉬는 각으로 가다가 걸리는 데서 톡 튕긴다
  const hit = Math.sqrt((2 * Math.abs(span)) / w ** 2) // 각가속도 w² 로 가는 시간 (초)
  motions.set(e.plate, { kind: 'swing', free: false, from, to: e.to, t0, hit: Math.min(hit, 0.6), dur: Math.min(hit, 0.6) * 1000 + BOUNCE_MS })
  setTimeout(() => Sound.play('tray'), Math.min(hit, 0.6) * 1000 + (t0 - now))
}

// 걸리지 않은 흔들이: 처음 자리(from)에서 쉬는 각(to)으로, 지나쳤다 돌아오며 줄어든다
function swingOff(m, t) {
  const span = m.to - m.from
  if (!m.free) {
    if (t < m.hit) return span * (t / m.hit) ** 2
    const b = t - m.hit
    return span - span * 0.1 * Math.exp(-b * 9) * Math.abs(Math.sin(b * 22))
  }
  const decay = Math.exp(-t * 2.2)
  let off = -span * decay * Math.cos(m.w * t) // 쉬는 각에서 떨어진 만큼 (+면 지나친 쪽이 dir)
  // 지나친 쪽에 걸림이 있으면 그 앞에서 튕긴다
  const over = off * m.dir
  if (over > m.room) off = m.dir * Math.max(0, m.room - (over - m.room) * 0.5)
  return span + off
}

// 내려앉는 판: 점점 빨리 떨어지다 걸리는 데서 살짝 튀어 오른다
function dropOff(m, t) {
  const span = m.to - m.from
  if (t < m.fall) return (GRAV * t * t) / 2 * Math.sign(span)
  const b = t - m.fall
  const lift = Math.min(8, Math.abs(span) * 0.12)
  return span - lift * Math.exp(-b * 8) * Math.abs(Math.sin(b * 18))
}

// 판을 지금 자리(축 둘레로 돌고 내려온 만큼)로 옮겨 그린다
function placeCtx(p, pose) {
  if (pose.dy) ctx.translate(0, pose.dy)
  if (pose.turn) {
    ctx.translate(p.pvx, p.pvy)
    ctx.rotate(pose.turn)
    ctx.translate(-p.pvx, -p.pvy)
  }
}

function doUndo() {
  if (!playing()) return
  finishAnim()
  if (!undo(game)) {
    if (game.history.length && game.undos <= 0) say(t('되돌리기를 다 썼어요'))
    return
  }
  falling = []
  motions = new Map()
  autoAt = 0
  pendingRestartAt = 0
  if (is90()) {
    run90.penalties += SCORE90.undo
    run90.stagePerfect = false
  }
  Sound.play('undo')
  say(t('한 수 되돌렸어요. 되돌리기 {n}번 남음', { n: game.undos }))
  showBar()
  save()
  dirty = true
}

function doAdd() {
  if (!playing() || !addSlot(game)) return
  pendingRestartAt = 0
  if (is90()) {
    run90.penalties += SCORE90.addSlot
    run90.stagePerfect = false
  } else keepSlots(slots() - 1)
  finishAnim()
  Sound.play('add')
  say(t('받침 칸을 하나 더 놓았어요'))
  showBar()
  save()
  dirty = true
}

function win(at) {
  endAt = at
  logEvent('clear')
  const perfect = game.added === 0 && game.undos === game.maxUndos
  if (is90()) {
    // 점수를 확정하고 대기 없이 다음 판으로. 폭죽은 90초가 끝날 때만 작게 터뜨린다
    const bonus = clearBonus90(game.level, perfect && run90.stagePerfect)
    run90.banked += progress90(game) + bonus
    pendingNextAt = at
    setTimeout(() => Sound.play('clear'), Math.max(0, at - performance.now()) + 120)
    fx.push({ kind: 'text', t0: at, dur: 1000, x: W / 2, y: H - 40, text: t('{n}단계 통과! +{bonus}점', { n: game.level, bonus }) })
    say(t('{n}단계 통과! 다음 단계로 갑니다', { n: game.level }))
    return
  }
  // 연습: 순위 제외. 최고 단계와 모아 둔 받침 더하기만 남긴다
  const best = store.read(BEST_KEY, 0)
  if (!(best >= game.level)) store.write(BEST_KEY, game.level)
  fx.push({ kind: 'banner', t0: at + 150, dur: 1300, text: perfect ? t('완벽해요!') : t('통과!') })
  setTimeout(() => {
    Sound.play('clear')
    if (perfect) celebrate(confetti, { duration: 900 })
  }, Math.max(0, at - performance.now()) + 180)
  let got = ''
  if (game.level % SLOT_EVERY === 0 && slots() < SLOTS_MAX) {
    keepSlots(slots() + 1)
    got = ` ${t('받침 더하기를 하나 받았어요. 가진 것 {n}개', { n: slots() })}`
    fx.push({ kind: 'banner', t0: at + 1500, dur: 1600, text: t('받침 더하기 +1'), sub: t('가진 것 {n}개', { n: slots() }) })
  }
  say(t('{n}단계 통과! {moves}번 만에 다 뺐어요. 화면을 누르면 다음 단계', { n: game.level, moves: game.moves }) + got)
  // 통과 화면을 보는 동안 다음 단계 판을 미리 만들어 둔다 (넘어갈 때 기다리지 않게).
  // 판을 푸는 동안에는 만들지 않는다 (휴대폰에서 손이 멈칫하지 않게)
  const next = game.level + 1
  setTimeout(() => (window.requestIdleCallback ?? setTimeout)(() => warm(next)), 1000)
}

// 90초가 끝났다. 부분 진행까지 점수로 세고 90초 리그에 올린다 (여유모드는 글로벌 제외)
function finish90(now) {
  run90.finished = true
  pendingNextAt = 0
  pendingRestartAt = 0
  autoAt = 0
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
  if (finalScore >= SCORE90.screw) {
    if (run90.easy && !shell.isEasy()) {
      // 여유모드로 늘어난 시간으로 낸 점수라 글로벌 순위에는 올리지 않고 내 기록에만 남긴다
      shell.saveLocalRank('90s', { score: finalScore, display: t('{n}점', { n: num(finalScore) }), label: t('여유모드') })
    } else hall.offer('90s', finalScore)
  }
  showBar()
  dirty = true
}

// 이 단계부터 바뀌는 규칙 - 단계 규칙을 바로 앞 단계와 견준다
function news(level) {
  if (level <= 1) return ''
  const spec = is90() ? levelSpec90 : levelSpec
  const now = spec(level)
  const before = spec(level - 1)
  const changes = []
  if (now.undos !== before.undos) changes.push(t('되돌리기 {n}번', { n: now.undos }))
  if (now.colors !== before.colors) changes.push(t('색이 {n}가지예요', { n: now.colors }))
  return changes.join(' · ')
}

function announce() {
  if (!started || is90()) return
  const sub = news(game.level)
  if (!sub) return
  fx.push({ kind: 'banner', t0: performance.now() + 150, dur: 1900, text: t('{n}단계', { n: game.level }), sub })
}

function nextLevel() {
  start(createGame(game.level + 1))
  sayLevel()
}

// 90초: 통과하면 바로 다음 단계 (시계는 계속 간다)
function advance90() {
  if (!is90() || run90.finished) return
  pendingNextAt = 0
  const keepFx = fx
  run90.stagePerfect = true
  start(createGame90(game.level + 1), { keepStarted: true })
  fx = keepFx
  const sub = news(game.level)
  if (sub) fx.push({ kind: 'text', t0: performance.now(), dur: 1400, x: W / 2, y: H - 40, text: sub })
  warmNext90(game.level + 1)
  say(t('{n}단계', { n: game.level }))
}

// 90초: 막히면 같은 판을 처음부터 (부분 진행 점수는 사라지고 도움 벌점은 남는다)
function restartStage90() {
  pendingRestartAt = 0
  run90.stagePerfect = false
  start(restart90(game), { keepStarted: true })
  say(t('같은 판을 처음부터 다시 합니다'))
}

function retry() {
  if (is90()) {
    if (run90?.finished || !started) newRun90()
    else if (game.moves > 0) restartStage90()
    return
  }
  start(restart(game))
  say(t('{n}단계 처음부터', { n: game.level }))
}

const sayLevel = () => say(t('{n}단계', { n: game.level }))

function start(next, { keepStarted = false } = {}) {
  game = next
  if (!is90()) {
    if (game.level === 1 && game.moves === 0) keepSlots(SLOTS_START)
    game.extra = slots()
  }
  share.hide()
  started = keepStarted ? started : !is90()
  pendingNextAt = 0
  pendingRestartAt = 0
  finishAnim()
  falling = []
  motions = new Map()
  autoAt = 0
  shakes = []
  fx = []
  cursor = -1
  endAt = 0
  againUntil = 0
  againBtn.textContent = t('다시')
  if (!is90()) save()
  showBar()
  showMode()
  announce()
  dirty = true
}

// 연습 다 푼 판은 다음 단계로 저장한다. 90초 모드는 저장하지 않는다 (늘 1단계부터)
function save() {
  if (is90()) return
  if (trial) {
    if ((game.won ? game.level + 1 : game.level) <= savedLevel) return
    trial = false
  }
  if (game.won) store.write(SAVE_KEY, freshSnapshot(game.level + 1))
  else store.write(SAVE_KEY, snapshot(game))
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
  start(loadPractice())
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

/* ---------- 버튼·자판 ---------- */

canvas.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return
  const [x, y] = toLogical(e)
  tapScrew(screwAt(x, y))
})

againBtn.addEventListener('click', () => {
  if (asking()) return
  const now = performance.now()
  if (started && game.moves > 0 && !game.won && !(is90() && run90?.finished) && now > againUntil) {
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
undoBtn.addEventListener('click', doUndo)
addBtn.addEventListener('click', doAdd)
marksBtn.addEventListener('click', () => {
  marks = !marks
  store.write(MARKS_KEY, marks)
  showBar()
  dirty = true
})
bindSoundButton(soundBtn, Sound)

// 자판: 남은 나사를 위에서 아래, 왼쪽에서 오른쪽 차례로 고른다
const order = () =>
  game.screws
    .map((s, i) => i)
    .filter((i) => !game.screws[i].out)
    .sort((a, b) => game.screws[a].y - game.screws[b].y || game.screws[a].x - game.screws[b].x)

// 엔터만 누르면 뺄 수 있는 나사 중 맨 위 것부터
const firstFree = () => order().find((i) => !covered(game, i)) ?? -1

window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || asking()) return
  const onControl = e.target instanceof Element && e.target.closest('button, a, input')
  if (e.code === 'KeyM' && !e.repeat) return soundBtn.click()
  if (e.code === 'KeyZ' || e.code === 'Backspace') {
    if (!onControl) e.preventDefault()
    return doUndo()
  }
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.code]
  if (step && playing()) {
    e.preventDefault()
    const list = order()
    if (!list.length) return
    const k = list.indexOf(cursor)
    cursor = list[k === -1 ? 0 : (k + step + list.length) % list.length]
    say(covered(game, cursor) ? t('가려진 나사') : t('뺄 수 있는 나사'))
    dirty = true
    return
  }
  if ((e.code === 'Enter' || e.code === 'Space') && !onControl) {
    e.preventDefault()
    if (proceed()) return
    if (cursor === -1 || game.screws[cursor]?.out) cursor = firstFree()
    tapScrew(cursor)
    if (game.screws[cursor]?.out) cursor = firstFree()
  }
})

function showBar() {
  levelBox.textContent = t('{n}단계', { n: game.level })
  leftBox.textContent = t('나사 {n}개', { n: game.screws.filter((s) => !s.out).length })
  undoBtn.textContent = t('되돌리기 {n}', { n: game.undos })
  const off = !playing()
  undoBtn.disabled = off || game.undos <= 0 || !game.history.length
  addBtn.textContent = t('받침 더하기 {n}', { n: game.extra })
  addBtn.disabled = off || game.extra <= 0 || game.added > 0
  marksBtn.setAttribute('aria-pressed', String(marks))
  if (is90()) ninetyBar.update(ninety, performance.now(), t('{n}점', { n: num(run90?.finished ? finalScore : score90Now()) }))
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

// 색마다 다른 무늬 (색이 헷갈리는 사람을 위해)
function drawMark(c, x, y, s) {
  ctx.fillStyle = BRIGHT[c] ? 'rgba(40, 30, 20, 0.6)' : 'rgba(255, 255, 255, 0.85)'
  ctx.strokeStyle = ctx.fillStyle
  ctx.lineWidth = Math.max(1.5, s * 0.24)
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
    default: poly([[0, -0.7], [0.2, -0.2], [0.68, -0.2], [0.3, 0.12], [0.45, 0.62], [0, 0.32], [-0.45, 0.62], [-0.3, 0.12], [-0.68, -0.2], [-0.2, -0.2]]) // 별
  }
}

// 나사 머리 하나. (x, y) 가운데, turn 은 돌린 각도, r 은 반지름
function drawScrew(c, x, y, turn = 0, r = R) {
  ctx.save()
  ctx.translate(x, y)
  // 그림자
  ctx.beginPath()
  ctx.arc(1.2, 2, r, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)'
  ctx.fill()
  // 머리
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.fillStyle = COLORS[c]
  ctx.fill()
  ctx.lineWidth = 1.5
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)'
  ctx.stroke()
  // 빛
  ctx.beginPath()
  ctx.arc(-r * 0.32, -r * 0.36, r * 0.32, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)'
  ctx.fill()
  if (marks) drawMark(c, 0, 0, r * 0.62)
  else {
    // 육각 홈
    ctx.rotate(turn)
    ctx.beginPath()
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2
      const px = Math.cos(a) * r * 0.42
      const py = Math.sin(a) * r * 0.42
      k ? ctx.lineTo(px, py) : ctx.moveTo(px, py)
    }
    ctx.closePath()
    ctx.fillStyle = LOOK.socket
    ctx.fill()
  }
  ctx.restore()
}

// 판 모양 길 (판 좌표, 이미 FX·FY 로 옮긴 상태에서)
function platePath(p) {
  ctx.save()
  ctx.translate(p.x, p.y)
  ctx.rotate(p.a)
  ctx.beginPath()
  if (p.kind === 'disc') ctx.arc(0, 0, p.r, 0, Math.PI * 2)
  else if (p.kind === 'bar') {
    const half = p.hl - p.ht
    ctx.moveTo(-half, -p.ht)
    ctx.lineTo(half, -p.ht)
    ctx.arc(half, 0, p.ht, -Math.PI / 2, Math.PI / 2)
    ctx.lineTo(-half, p.ht)
    ctx.arc(-half, 0, p.ht, Math.PI / 2, (Math.PI * 3) / 2)
    ctx.closePath()
  } else if (ctx.roundRect) ctx.roundRect(-p.hw, -p.hh, p.hw * 2, p.hh * 2, 14)
  else ctx.rect(-p.hw, -p.hh, p.hw * 2, p.hh * 2)
  ctx.restore()
}

function drawPlate(p, k, alpha = 1) {
  platePath(p)
  ctx.globalAlpha = LOOK.plateAlpha * alpha
  ctx.fillStyle = LOOK.plates[p.tint % LOOK.plates.length]
  ctx.fill()
  ctx.globalAlpha = alpha
  ctx.strokeStyle = LOOK.plateEdge
  ctx.lineWidth = 1.5
  ctx.stroke()
  // 나사 구멍 (뺀 자리는 빈 구멍, 박힌 자리는 나사가 덮는다)
  for (const s of game.screws) {
    if (s.plate !== k || !s.out) continue
    ctx.beginPath()
    ctx.arc(s.x, s.y, R * 0.55, 0, Math.PI * 2)
    ctx.fillStyle = LOOK.hole
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

function shakeOffset(kind, i, now) {
  const sh = shakes.find((s) => s.kind === kind && (kind === 'tray' || s.i === i))
  if (!sh) return 0
  const p = (now - sh.t0) / SHAKE_MS
  return p < 1 ? Math.sin(p * Math.PI * 6) * 5 * (1 - p) : 0
}

function drawField(now) {
  ctx.save()
  ctx.translate(FX, FY)
  game.plates.forEach((p, k) => {
    if (p.gone) return
    ctx.save()
    placeCtx(p, poseOf(k, now))
    drawPlate(p, k)
    ctx.restore()
    game.screws.forEach((s, i) => {
      if (s.plate !== k || s.out) return
      drawScrew(s.color, s.x + shakeOffset('screw', i, now), s.y)
      if (i === cursor && document.activeElement === canvas) {
        ctx.beginPath()
        ctx.arc(s.x, s.y, R + 5, 0, Math.PI * 2)
        ctx.strokeStyle = LOOK.ink
        ctx.lineWidth = 2.5
        ctx.stroke()
      }
    })
  })
  // 떨어지는 판 - 맨 위에, 아래로 떨어지며 흐려진다
  for (const f of falling) {
    const p = (now - f.t0) / FALL_MS
    if (p < 0 || p >= 1) continue
    const plate = game.plates[f.plate]
    // 매달렸거나 내려앉았던 자리에서 떨어진다
    const at = placed(plate, plate.turn, plate.pvx, plate.pvy, plate.dy)
    ctx.save()
    ctx.translate(at.x, at.y + p * p * 260)
    ctx.rotate(f.spin * p)
    ctx.translate(-at.x, -at.y)
    placeCtx(plate, plate)
    drawPlate(plate, f.plate, 1 - p)
    ctx.restore()
  }
  ctx.restore()
}

// 공구함 하나 (x 왼쪽 위). n 칸을 채워 그린다. hide(at) 이 참인 칸은 비워 둔다 (나사가 날아오는 중)
function drawBox(x, y, color, n, hide, alpha = 1) {
  ctx.globalAlpha = alpha
  roundRect(x, y, BOX_W, BOX_H, 12)
  ctx.fillStyle = LOOK.box
  ctx.fill()
  ctx.lineWidth = 2
  ctx.strokeStyle = COLORS[color]
  ctx.stroke()
  // 손잡이 줄 (공구함 색)
  roundRect(x + 10, y + 6, BOX_W - 20, 6, 3)
  ctx.fillStyle = COLORS[color]
  ctx.fill()
  for (let at = 0; at < PER_BOX; at++) {
    const hx = x + BOX_W * ((at + 0.5) / PER_BOX)
    const hy = y + BOX_H / 2 + 4
    ctx.beginPath()
    ctx.arc(hx, hy, R + 2, 0, Math.PI * 2)
    ctx.fillStyle = LOOK.slot
    ctx.fill()
    if (at < n && !hide(at)) drawScrew(color, hx, hy)
  }
  ctx.globalAlpha = 1
}

// 공구함이 닫힐 때 찍히는 종이 비행기 스탬프
function drawPlaneStamp(x, y, alpha) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(-0.28)
  ctx.globalAlpha = alpha
  ctx.beginPath()
  ctx.moveTo(13, 0)
  ctx.lineTo(-11, -8)
  ctx.lineTo(-4, 0)
  ctx.lineTo(-11, 9)
  ctx.closePath()
  ctx.fillStyle = '#FAF3E3'
  ctx.fill()
  ctx.lineWidth = 1.6
  ctx.strokeStyle = '#C46A4A'
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(13, 0)
  ctx.lineTo(-4, 0)
  ctx.stroke()
  ctx.restore()
}

function drawBoxes(now) {
  for (let b = 0; b < BOXES; b++) {
    const box = game.boxes[b]
    const sw = swaps.get(b)
    const pending = (gen) => (at) => flights.some((f) => f.gen === gen && f.at === at && now < f.t0 + f.dur)
    if (sw && now < sw.t0 + SWAP_MS) {
      const p = clamp01((now - sw.t0) / SWAP_MS)
      // 다 찬 공구함: 종이 비행기 스탬프가 찍히고 위로 빠지며 흐려진다
      drawBox(BOX_X[b], BOX_Y - ease(p) * 30, sw.old.color, PER_BOX, pending(sw.old.gen), 1 - ease(p))
      drawPlaneStamp(BOX_X[b] + BOX_W - 20, BOX_Y - ease(p) * 30 + 15, 1 - ease(p))
      // 새 공구함: 옆에서 들어온다
      if (box && p > 0) drawBox(BOX_X[b] + (1 - ease(p)) * 40, BOX_Y, box.color, box.n, () => true, ease(p))
      continue
    }
    if (!box) {
      // 남은 공구함이 없다
      roundRect(BOX_X[b], BOX_Y, BOX_W, BOX_H, 12)
      ctx.setLineDash([5, 5])
      ctx.strokeStyle = LOOK.line
      ctx.lineWidth = 1.5
      ctx.stroke()
      ctx.setLineDash([])
      continue
    }
    drawBox(BOX_X[b], BOX_Y, box.color, box.n, pending(box.gen))
  }
  // 다음에 올 공구함 색 (세 개까지)
  const next = game.queue.slice(game.qi, game.qi + 3)
  const x = 296
  ctx.fillStyle = LOOK.soft
  ctx.font = `600 11px ${FONT}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(next.length ? t('다음') : t('끝'), x + 24, BOX_Y + 8)
  next.forEach((c, k) => {
    roundRect(x + k * 17, BOX_Y + 22, 14, 26, 4)
    ctx.fillStyle = COLORS[c]
    ctx.fill()
    if (marks) drawMark(c, x + k * 17 + 7, BOX_Y + 35, 5)
  })
}

function drawTray(now) {
  const n = game.tray.length
  const dx = shakeOffset('tray', 0, now)
  const w = (n - 1) * SLOT_GAP + R * 2 + 18
  roundRect(W / 2 - w / 2 + dx, TRAY_Y - R - 9, w, (R + 9) * 2, R + 9)
  ctx.fillStyle = LOOK.tray
  ctx.fill()
  ctx.strokeStyle = LOOK.line
  ctx.lineWidth = 1
  ctx.stroke()
  for (let s = 0; s < n; s++) {
    const x = slotX(s, n) + dx
    ctx.beginPath()
    ctx.arc(x, TRAY_Y, R + 2, 0, Math.PI * 2)
    ctx.fillStyle = LOOK.slot
    ctx.fill()
    const hold = holds.get(s)
    const coming = flights.some((f) => f.slot === s && now < f.t0 + f.dur)
    const color = hold && now < hold.until ? hold.color : coming ? null : game.tray[s]
    if (color !== null && color !== undefined) drawScrew(color, x, TRAY_Y)
  }
  // 받침이 거의 찼으면 알린다
  const used = game.tray.filter((c) => c !== null).length
  if (used >= n - 1 && !game.won) {
    ctx.fillStyle = used >= n ? '#c2412d' : LOOK.gold
    ctx.font = `700 11px ${FONT}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(used >= n ? t('받침이 꽉 찼어요') : t('받침 한 칸 남음'), W / 2, TRAY_Y + R + 18)
  }
}

function drawFlights(now) {
  for (const f of flights) {
    if (now < f.t0) {
      continue
    }
    const p = (now - f.t0) / f.dur
    if (p >= 1) continue
    if (f.spin) {
      const spinP = (SPIN_MS / f.dur)
      if (p < spinP) {
        // 제자리에서 돌며 살짝 커진다
        const q = p / spinP
        drawScrew(f.color, f.x0, f.y0, q * Math.PI * 2, R * (1 + 0.15 * q))
        continue
      }
      const q = ease((p - spinP) / (1 - spinP))
      drawScrew(f.color, f.x0 + (f.x1 - f.x0) * q, f.y0 + (f.y1 - f.y0) * q - Math.sin(q * Math.PI) * 30, 0, R * (1.15 - 0.15 * q))
    } else {
      const q = ease(p)
      drawScrew(f.color, f.x0 + (f.x1 - f.x0) * q, f.y0 + (f.y1 - f.y0) * q - Math.sin(q * Math.PI) * 20)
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
      ctx.font = `800 18px ${FONT}`
      ctx.fillText(f.text, f.x, f.y - p * 16)
    } else {
      ctx.globalAlpha = p < 0.15 ? p / 0.15 : p > 0.75 ? (1 - p) / 0.25 : 1
      const s = 0.85 + 0.15 * ease(p / 0.15)
      const boxH = f.sub ? 92 : 64
      const cy = FY + FH / 2
      roundRect(30, cy - boxH / 2, W - 60, boxH, 16)
      ctx.fillStyle = LOOK.shade
      ctx.fill()
      ctx.save()
      ctx.translate(W / 2, cy - (f.sub ? 14 : 0))
      ctx.scale(s, s)
      ctx.fillStyle = LOOK.ink
      ctx.font = `800 30px ${FONT}`
      ctx.fillText(f.text, 0, 0)
      ctx.restore()
      if (f.sub) {
        ctx.fillStyle = LOOK.soft
        ctx.font = `600 14px ${FONT}`
        ctx.fillText(f.sub, W / 2, cy + 22)
      }
    }
    ctx.globalAlpha = 1
  }
}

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
  const fade = clamp01((since - END_MS) / 250)
  if (fade <= 0) return
  const ready = since > END_MS
  if (is90()) {
    // 90초 종료 화면: 점수와 도달 단계, 최고 점수
    const best = store.read(BEST90_KEY, 0)
    const note = best > finalScore
      ? t('{score}점 · {n}단계까지 · 최고 {best}점', { score: num(finalScore), n: game.level, best: num(best) })
      : t('{score}점 · {n}단계까지', { score: num(finalScore), n: game.level })
    return cover(fade, t('90초 끝!'), note, ready && t('눌러서 한 번 더'), LOOK.gold)
  }
  cover(fade, t('{n}단계 통과', { n: game.level }), clearNote(), ready && t('눌러서 다음 단계 →'), LOOK.gold)
}

// 연습 통과 화면·공유 카드의 한 줄: "42번 만에 · 도움 없이"
function clearNote() {
  const used = game.maxUndos - game.undos
  const helped = [used && t('되돌리기 {n}', { n: used }), game.added && t('받침 더하기')].filter(Boolean)
  return [t('{n}번 만에', { n: game.moves }), ...(helped.length ? helped : [t('도움 없이')])].join(' · ')
}

// 공유 카드에 넣을 판: 이 단계를 처음 열었을 때의 판, 늘 밝은 색으로 (다 푼 판은 비어 있어서)
function boardShot() {
  const cv = document.createElement('canvas')
  const x0 = FX - 4
  const y0 = FY - 4
  cv.width = (FW + 8) * 2
  cv.height = (FH + 8) * 2
  const keep = [ctx, LOOK, game, cursor, falling, shakes, motions]
  try {
    ctx = cv.getContext('2d')
    ctx.setTransform(2, 0, 0, 2, -x0 * 2, -y0 * 2)
    LOOK = LIGHT
    game = createGame(keep[2].level)
    cursor = -1
    falling = []
    shakes = []
    motions = new Map()
    ctx.fillStyle = '#fffdf8'
    ctx.fillRect(x0, y0, FW + 8, FH + 8)
    drawField(performance.now())
  } finally {
    ;[ctx, LOOK, game, cursor, falling, shakes, motions] = keep
  }
  return cv
}

function draw(now) {
  ctx.clearRect(0, 0, W, H)
  if (!started) {
    // 90초 시작 전: 판을 가리고 규칙을 알려 준다 (누른 때부터 시계가 간다)
    const easy = shell.isEasy()
    const rules = easy
      ? t('여유모드 {s}초 · 순위 제외 · 1단계부터', { s: Math.round((90000 * 1.35) / 1000) })
      : t('1단계부터 · 단계 통과하면 바로 다음 판')
    cover(1, t('90초 게임'), rules, t('눌러서 시작'), LOOK.gold)
    const best = store.read(BEST90_KEY, 0)
    ctx.font = `600 13px ${FONT}`
    ctx.fillStyle = LOOK.soft
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(best ? t('최고 {best}점 · 나사 {screw}점, 공구함 +{box}점', { best: num(best), screw: SCORE90.screw, box: SCORE90.box }) : t('나사 {screw}점, 공구함 +{box}점, 통과 보너스까지', { screw: SCORE90.screw, box: SCORE90.box }), W / 2, H / 2 + 88)
    return
  }
  drawBoxes(now)
  drawTray(now)
  drawField(now)
  drawFlights(now)
  drawFx(now, 'text')
  if ((is90() && run90?.finished) || (!is90() && game.won)) drawEnd(now)
  else if (game.stuck) pill(t('뺄 나사가 없어요 · 되돌리기나 받침 더하기'), H - 34)
  else if (game.moves === 0 && game.level === 1) pill(t('나사를 눌러 빼세요 · 같은 색 공구함으로 들어가요'), H - 34)
  drawFx(now, 'banner')
}

/* ---------- 돌리기 ---------- */

function frame(now) {
  if (!is90() && game.won && !share.shown && now - endAt > END_MS) {
    share.show({ mode: 'normal', headline: t('{n}단계 통과', { n: game.level }), detail: clearNote(), shot: boardShot })
  }
  if (is90()) {
    ninetyBar.update(ninety, now, t('{n}점', { n: num(run90?.finished ? finalScore : score90Now()) }))
    if (started && !run90.finished && remainingMs(ninety, now) <= 0) finish90(now)
    else if (pendingNextAt && now >= pendingNextAt) advance90()
    else if (pendingRestartAt && now >= pendingRestartAt) restartStage90()
  }
  if (autoAt && now >= autoAt) {
    if (!playing() || game.stuck) autoAt = 0
    else {
      autoAt = now + AUTO_MS
      tapScrew(autoPick(game))
    }
  }
  if (flights.length) flights = flights.filter((f) => now < f.t0 + f.dur)
  for (const [b, s] of swaps) if (now >= s.t0 + SWAP_MS) swaps.delete(b)
  for (const [s, h] of holds) if (now >= h.until) holds.delete(s)
  if (falling.length) falling = falling.filter((f) => now < f.t0 + FALL_MS)
  if (shakes.length) shakes = shakes.filter((s) => now - s.t0 < SHAKE_MS)
  for (const [k, m] of motions) if (now >= m.t0 + m.dur) motions.delete(k)
  if (fx.length) fx = fx.filter((f) => now - f.t0 < f.dur)
  const ending = ((is90() && run90?.finished) || (!is90() && game.won)) && now - endAt < END_MS + 300
  const moving = flights.length > 0 || swaps.size > 0 || holds.size > 0 || falling.length > 0 || motions.size > 0 || shakes.length > 0 || fx.length > 0 || ending
  if (dirty || moving || wasMoving) {
    draw(now)
    dirty = false
  }
  wasMoving = moving
  requestAnimationFrame(frame)
}

new MutationObserver(() => {
  LOOK = isDark() ? DARK : LIGHT
  dirty = true
}).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
canvas.addEventListener('focus', () => (dirty = true))
canvas.addEventListener('blur', () => (dirty = true))
window.addEventListener('resize', resize)
resize()
if (is90()) newRun90()
else {
  start(game)
  if (!jumped) askResume()
}
requestAnimationFrame(frame)
hall.show('90s')
