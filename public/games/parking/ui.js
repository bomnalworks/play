// 봄날 주차장 - 화면·입력·소리 (규칙은 logic.js)
//
// 메인 모드는 90초: 1단계부터 전체 90초 카운트다운(js/ninety.js) 안에 단계를 이어 풀고,
// 점수(부분 진행 포함)로 90초 리그 순위를 겨룬다. 기존 보통 모드는 연습(순위 제외)으로 남고,
// 친구 도전 링크는 연습 판으로 겨룬다. 연습 단계와 최고 기록은 이 브라우저에만 남는다.
//
// 그림은 '보이는 판'(view)을 따로 들고 그린다. 규칙(game)은 누르는 순간 끝까지 바뀌지만,
// 화면은 차가 날아가 앉고 → 칸이 빠지고 → 새 칸이 들어오고 → 임시 주차 차가 옮겨 가는 순서를
// 정해진 시각(ops)에 하나씩 view 에 반영한다. 빨리 연달아 눌러도 순서가 꼬이지 않게, 새 움직임은 앞 움직임이 끝난 뒤에 붙는다.
import { track, store } from '../../js/browser.js'
import { createSound, bindSoundButton, FANFARE, GO, TIME_UP } from '../../js/sound.js'
import { celebrate, calm } from '../../js/celebrate.js'
import { mountAd } from '../../js/ad.js'
import { createShare } from '../../js/share.js'
import { createShell } from '../../js/shell.js'
import { createHall } from '../../js/scores.js'
import { shakeEl } from '../../js/fx.js'
import { makeT, num } from '../../js/lang.js'
import * as dicts from './strings.js'
import { createNinety, startNinety, pauseNinety, remainingMs, mountNinetyBar } from '../../js/ninety.js'
import {
  SPOTS, MAX_LEVEL, levelSpec, levelSpec90, createGame, createGame90, restart, restart90, tap, undo, addSpot, useHint, hasMove, canTap, canRescue, settled, finish,
  snapshot, freshSnapshot, restore, prepare, prepare90, SCORE90, progress90, clearBonus90, total90, encodeVs, decodeVs, compareVs, helpUsed,
} from './logic.js'

// 연습(기존 보통) 모드만 단계를 이어 간다. 90초 모드는 늘 1단계부터 새로 시작한다
const SAVE_KEY = 'bomnal-parking-save-v1'
const BEST_KEY = 'bomnal-parking-best-v1'
const BEST90_KEY = 'bomnal-parking-90-best-v1'
const MODE_KEY = 'bomnal-parking-mode-v1'
const SOUND_KEY = 'bomnal-parking-sound-v1'
const MARKS_KEY = 'bomnal-parking-marks-v1'
const END_MS = 900 // 끝나고 이만큼 지나면 끝 화면이 뜨고, 그때부터 눌러서 넘어간다
const AGAIN_MS = 2500 // 하던 판에서 '다시'를 한 번 누르면 이만큼 기다리며 한 번 더 누르길 받는다
const HINT_MS = 2600 // 힌트 차가 빛나는 시간
const SHAKE_MS = 320
// 움직임 길이 (ms)
const FLY = 240 // 차가 줄 → 칸·임시 주차로
const SLIDE = 180 // 줄의 남은 차가 한 칸 앞으로
const PAUSE = 140 // 칸이 다 찬 걸 잠깐 보여 준다
const LEAVE = 320 // 다 찬 칸이 위로 빠진다
const ARRIVE = 260 // 새 칸이 내려온다
const AUTO = 240 // 임시 주차 차가 칸으로
const LAG_FAST = 450 // 움직임이 이만큼 밀려 있으면 새 움직임은 반 길이로 (빨리 누르는 사람이 기다리지 않게)
const AUTO_SPEED = 0.45 // 판 끝 자동 주차는 이 배율로 빠르게 (후루룩)

// 화면 배치 (논리 좌표 - 캔버스 360×560. 실제 크기는 CSS 가 정한다)
const W = 360
const H = 560
const CW = 38 // 차 너비
const CH = 50 // 차 길이
const GAP = 6
const BAY_W = CW * 2 + GAP * 3 // 주차 칸 하나 (2×2 자리)
const BAY_H = CH * 2 + GAP * 3
const BAY_Y = 12
const INFO_Y = BAY_Y + BAY_H + 18 // '다음 칸' 줄 (가운데 높이)
const WAIT_Y = INFO_Y + 16 // 임시 주차 칸 위
const WAIT_H = CH + 12
const LANE_Y = WAIT_Y + WAIT_H + 22 // 줄 맨 앞 차 위
const PITCH = CH + 10 // 줄에서 차 사이 간격
// 줄의 차는 앞 FULL 대만 크게, 그 뒤는 작은 막대로 끝까지 그린다 (판 정보를 다 보여 줘야 보고 따져서 풀 수 있다)
const FULL = 3
const MINI_Y = LANE_Y + FULL * PITCH + 2 // 작은 막대가 시작하는 높이
const MINI_BOTTOM = H - 8

// 차 10색 - 테라코타·짙은 초록(봄날웍스 브랜드)을 첫 색으로, 나머지는 저채도 종이 모형 차 색
const COLORS = ['#C46A4A', '#2F4A3C', '#B9974F', '#5B7A99', '#7D6B91', '#B76E79', '#4E7E7A', '#8A6D4B', '#7A7A72', '#9AA65C']
const BRIGHT = COLORS.map((hex) => {
  const v = parseInt(hex.slice(1), 16)
  return ((v >> 16) & 255) * 0.299 + ((v >> 8) & 255) * 0.587 + (v & 255) * 0.114 > 150
})
const FONT = 'Pretendard, "Malgun Gothic", sans-serif'

const LIGHT = { lot: '#efe7d8', road: '#e6dccb', stall: 'rgba(255, 255, 255, 0.75)', glass: 'rgba(38, 48, 60, 0.6)', light: '#fff4c2', wheel: '#3a322c', ink: '#3a322c', soft: '#6b5f55', shade: 'rgba(250, 243, 227, 0.94)', gold: '#b85c38', glow: 'rgba(196, 106, 74, 0.55)', roof: 'rgba(250, 243, 227, 0.72)', danger: 'rgba(196, 106, 74, 0.28)', line: '#cfc2ad', shadow: 'rgba(58, 50, 44, 0.18)' }
const DARK = { lot: '#2c2620', road: '#332c25', stall: 'rgba(255, 255, 255, 0.22)', glass: 'rgba(20, 24, 30, 0.7)', light: '#fff1b0', wheel: '#14110e', ink: '#ede6da', soft: '#b5a99a', shade: 'rgba(30, 26, 22, 0.92)', gold: '#d89a7a', glow: 'rgba(216, 154, 122, 0.6)', roof: 'rgba(250, 243, 227, 0.55)', danger: 'rgba(196, 106, 74, 0.38)', line: '#4a4038', shadow: 'rgba(0, 0, 0, 0.35)' }
// 어둡게/밝게 단추(js/theme.js)가 <html> 에 dark 를 붙이고 뗀다
const isDark = () => document.documentElement.classList.contains('dark')
let LOOK = isDark() ? DARK : LIGHT

const TUNES = {
  wait: [[392, 0.05, 0], [330, 0.06, 60]],
  park: [[587, 0.05, 0], [784, 0.06, 60]],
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
let ctx = canvas.getContext('2d') // 공유 카드에 넣을 그림을 따로 그릴 때 잠깐 바꿔 낀다 (boardShot)
const confetti = $('#confetti')
const levelBox = $('#level')
const leftBox = $('#left')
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
const modeBtns = { '90s': $('#mode-90'), practice: $('#mode-practice') }
const clockBox = $('#clock')
const ninetyBox = $('#ninety')
const ninetyBar = mountNinetyBar(ninetyBox)
const vsBox = $('#vs')

const Sound = createSound(SOUND_KEY, TUNES)
const share = createShare({ wrap: canvas.parentElement, game: t('봄날 주차장'), path: '/games/parking/' })
// 명예의 전당: 90초 리그('90s' 판)만 쓴다. 연습·친구 도전은 글로벌 순위 제외
const hall = createHall('parking')
let run90 = null
let ninety = createNinety()
let started = false
let mode = store.read(MODE_KEY, '90s') === 'practice' ? 'practice' : '90s'
const shell = createShell({
  gameId: 'parking',
  onAccessibilityChange: (state) => {
    if (!state.easyMode || mode !== '90s' || rival || !started || !run90 || run90.finished || run90.extended) return
    ninety.durationMs = Math.round(ninety.durationMs * 1.35)
    run90.easy = true
    run90.extended = true
  },
})
let marks = store.read(MARKS_KEY, false) === true
const is90 = () => mode === '90s' && !rival
const logEvent = (name) => track(is90() ? `parking_90_${name}` : `parking_${name}`)

function loadPractice() {
  const saved = store.read(SAVE_KEY, null)
  return restore(saved) ?? createGame(saved?.level ?? 1)
}
// 주소에 ?level=20 처럼 붙이면 그 단계부터 새로 시작한다 (해 보기·공유용). 한 번 쓰면 주소에서 level 만 지운다
// 친구 도전 링크 ?vs=7-423-0 (logic.js encodeVs) 로 오면 그 단계를 친구 기록과 겨룬다 - 하던 판·단계는 건드리지 않는다
const params = new URLSearchParams(location.search)
const asked = Number(params.get('level'))
let rival = decodeVs(params.get('vs')) // 겨루는 친구 기록 { level, ms, help } (겨루는 중이 아니면 null)
const jumped = rival !== null || (Number.isInteger(asked) && asked >= 1 && asked <= MAX_LEVEL) // 그러면 '이어서 할까요?'를 묻지 않는다
if (params.has('level') || params.has('vs')) {
  params.delete('level')
  params.delete('vs')
  const rest = params.toString()
  history.replaceState(null, '', location.pathname + (rest ? `?${rest}` : '') + location.hash)
}
// 저장된 단계보다 낮은 단계 링크는 '체험' - 저장된 단계를 넘어설 때까지 저장하지 않는다 (하던 단계를 지우지 않게)
if (rival || jumped) mode = 'practice'
const savedLevel = store.read(SAVE_KEY, null)?.level ?? 1
let trial = !rival && jumped && savedLevel > asked
let game = rival ? createGame(rival.level) : jumped ? createGame(asked) : is90() ? createGame90(1) : loadPractice()

let pendingNextAt = 0
let pendingRestartAt = 0
let finalScore = 0
let shownClock = ''
let playStart = 0 // 이 판 첫 수를 둔 시각 - 걸린 시간은 첫 수부터 마지막 수까지 (도전 링크·통과 한 줄)
let playMs = 0 // 끝난 판의 걸린 시간
let verdict = 0 // 친구와 겨룬 결과: 1 이김, 0 비김, -1 짐

let view = null // 보이는 판 { pos, bays, next, wait }
let ops = [] // 정해진 시각에 view 에 반영할 일 { at, run }
let busyUntil = 0 // 이미 잡힌 움직임이 끝나는 시각
let flyers = [] // 날아가는 차 { color, x0, y0, x1, y1, t0, dur }
// 움직임 길이(dur)는 animate 가 정한 배율대로 (빨리 누를 때·자동 주차·움직임 줄이기)
let slides = new Map() // 줄 → 남은 차가 앞으로 미끄러지는 중 { t0, dur }
let ghosts = [] // 빠져나가는 칸 { k, color, t0, dur }
let arrives = new Map() // 칸 자리 → 새 칸이 내려오는 중 { t0, dur }
let shakes = new Map() // 줄 → 흔들기 시작 시각
let cursor = -1 // 자판으로 고른 줄
let fx = [] // 지나가는 글자 { kind: 'text'|'banner', … }
let hintAt = null // { lane, t0 }
let stuck = false // 보낼 차가 하나도 없다 (도움은 남았다)
let endAt = 0
let againUntil = 0
let dirty = true
let wasMoving = false

/* ---------- 배치 ---------- */

const bayX = (k) => {
  const n = game.bays.length
  const gap = 10
  return (W - (n * BAY_W + (n - 1) * gap)) / 2 + k * (BAY_W + gap)
}
// 칸 안 자리: 0 왼쪽 위, 1 오른쪽 위, 2 왼쪽 아래, 3 오른쪽 아래
const stallXY = (k, s) => [bayX(k) + GAP + (s % 2) * (CW + GAP), BAY_Y + GAP + Math.floor(s / 2) * (CH + GAP)]
const waitStep = () => Math.min(56, (W - 40) / view.wait.length)
const waitX = (j) => W / 2 - (view.wait.length * waitStep()) / 2 + j * waitStep() + (waitStep() - CW) / 2
const waitXY = (j) => [waitX(j), WAIT_Y + 6]
const laneW = () => Math.min(66, (W - 20) / game.board.lanes.length)
const laneX = (i) => W / 2 - (game.board.lanes.length * laneW()) / 2 + i * laneW() // 줄 칸 왼쪽
const carX = (i) => laneX(i) + (laneW() - CW) / 2
// 줄에서 k 번째(0 이 맨 앞) 차의 높이. 앞 FULL 대는 큰 차 간격, 그 뒤는 남은 차 수(left)에 맞춘 작은 막대 간격
const miniPitch = (left) => Math.max(7, Math.min(16, (MINI_BOTTOM - MINI_Y) / Math.max(1, left - FULL)))
const laneY = (k, left) => (k < FULL ? LANE_Y + k * PITCH : MINI_Y + (k - FULL) * miniPitch(left))
const laneXY = (i, k) => [carX(i), laneY(k, game.board.lanes[i].length - view.pos[i])]

// 누른 자리의 줄 (줄 칸 어디를 눌러도 그 줄 맨 앞 차)
function laneAt(x, y) {
  if (y < LANE_Y - 14) return -1
  for (let i = 0; i < game.board.lanes.length; i++) if (x >= laneX(i) && x < laneX(i) + laneW()) return i
  return -1
}

function toLogical(e) {
  const box = canvas.getBoundingClientRect()
  return [((e.clientX - box.left) / box.width) * W, ((e.clientY - box.top) / box.height) * H]
}

/* ---------- 보이는 판 ---------- */

// 움직임을 다 버리고 보이는 판을 규칙 판에 맞춘다 (새 판·되돌리기·자리 더하기)
function syncView() {
  view = { pos: game.pos.slice(), bays: game.bays.map((b) => (b ? { ...b } : null)), next: game.next, wait: game.wait.slice() }
  ops = []
  busyUntil = 0
  flyers = []
  slides = new Map()
  ghosts = []
  arrives = new Map()
  dirty = true
}

// 움직임이 다 끝난 때로 (끝 화면·공유 그림 전에)
function flushView() {
  for (const op of ops) op.run(performance.now())
  ops = []
  flyers = []
  busyUntil = 0
}

const schedule = (at, run) => ops.push({ at, run })

/**
 * 한 수가 만든 일(events)을 보이는 판의 움직임으로 잡는다.
 * 첫 일은 i 번 줄 맨 앞 차가 칸이나 임시 주차로 가는 것, 그 뒤로는 칸 빠짐·새 칸·임시 주차 차 옮기기.
 */
function animate(i, color, events, now, speed = 1) {
  let c = Math.max(now, busyUntil)
  const k = calm() ? 0 : (c - now > LAG_FAST ? 0.5 : 1) * speed // 움직임 길이 배율
  // 첫 일: 줄에서 떠나 날아간다
  const first = events[0]
  const startAt = c
  schedule(startAt, (at) => {
    const [x0, y0] = laneXY(i, 0)
    view.pos[i] += 1
    slides.set(i, { t0: at, dur: Math.max(1, SLIDE * k) })
    const [x1, y1] = first.type === 'wait' ? waitXY(first.spot) : stallXY(first.bay, first.slot)
    flyers.push({ color, x0, y0, x1, y1, t0: at, dur: FLY * k })
  })
  c += FLY * k
  if (first.type === 'wait') {
    schedule(c, () => {
      view.wait[first.spot] = first.color
      Sound.play('wait')
    })
  } else {
    schedule(c, () => {
      view.bays[first.bay].count += 1
      Sound.play('park')
    })
  }
  for (let e = 1; e < events.length; e++) {
    const ev = events[e]
    if (ev.type === 'leave') {
      c += PAUSE * k
      schedule(c, (at) => {
        ghosts.push({ k: ev.bay, color: ev.color, t0: at, dur: Math.max(1, LEAVE * k) })
        view.bays[ev.bay] = null
        Sound.play('done')
        // 칸이 빠지면 종이 비행기 스탬프. 90초에서는 시간 대신 점수를 더한다
        fx.push({ kind: 'text', t0: at, dur: 900, x: bayX(ev.bay) + BAY_W / 2, y: BAY_Y + BAY_H / 2, text: is90() ? t('✈ +{n}점', { n: SCORE90.bay }) : t('✈ 출차') })
      })
      c += LEAVE * k
    } else if (ev.type === 'arrive') {
      schedule(c, (at) => {
        view.bays[ev.bay] = { q: ev.q, count: 0 }
        view.next = ev.q + 1
        arrives.set(ev.bay, { t0: at, dur: Math.max(1, ARRIVE * k) })
      })
      c += ARRIVE * k
    } else if (ev.type === 'auto') {
      const park = events[++e] // 'auto' 다음은 늘 그 차가 들어가는 'park'
      schedule(c, (at) => {
        const [x0, y0] = waitXY(ev.from)
        view.wait[ev.from] = null
        const [x1, y1] = stallXY(park.bay, park.slot)
        flyers.push({ color: ev.color, x0, y0, x1, y1, t0: at, dur: AUTO * k })
      })
      c += AUTO * k
      schedule(c, () => {
        view.bays[park.bay].count += 1
        Sound.play('park')
      })
    }
  }
  busyUntil = c
  return c
}

// 때가 된 일을 보이는 판에 반영한다
function runOps(now) {
  if (!ops.length) return false
  let ran = false
  while (ops.length && ops[0].at <= now) {
    const op = ops.shift()
    op.run(op.at)
    ran = true
  }
  return ran
}

/* ---------- 놀이 ---------- */

const asking = () => !askBox.hidden // '이어서 할까요?' 창이 떠 있다 - 그동안은 그 창의 버튼만 받는다

// 끝난 판이면 다음 단계로·같은 단계 처음부터, 시작 전이면 시계를 돌린다.
function proceed() {
  if (is90() && run90?.finished) {
    if (performance.now() - endAt > END_MS) newRun90()
    return true
  }
  if (game.won) {
    if (is90()) advance90()
    else if (performance.now() - endAt > END_MS) {
      if (rival && verdict > 0) leaveRival()
      else if (rival) retry()
      else nextLevel()
    }
    return true
  }
  if (game.over) {
    if (is90()) restartStage90()
    else if (performance.now() - endAt > END_MS) retry()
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

function warmNext90(stage) {
  setTimeout(() => (window.requestIdleCallback ?? setTimeout)(() => prepare90(stage)), 600)
}

function begin() {
  started = true
  run90.easy = shell.isEasy()
  run90.extended = run90.easy
  ninety = createNinety(run90.easy ? Math.round(90000 * 1.35) : 90000)
  startNinety(ninety, performance.now())
  Sound.play('go')
  showBar()
  warmNext90(game.level + 1)
  say(t('시작! {s}초 동안 차를 주차해 점수를 모으세요', { s: Math.round(ninety.durationMs / 1000) }))
  dirty = true
}

const playing = () => started && !game.won && !game.over && !(is90() && run90?.finished) && !asking()
const score90Now = () => (run90 ? total90(run90.banked, run90.penalties, game.won ? null : game) : 0)

function tapLane(i) {
  if (asking() || proceed()) return
  if (i < 0) return
  const now = performance.now()
  if (!canTap(game, i)) return shake(i, now)
  const res = tap(game, i)
  hintAt = null
  if (game.moves === 1 && (!is90() || game.level === 1)) logEvent('start')
  if (!playStart) playStart = now
  let done = animate(i, res.color, res.events, now)
  // 앞으로 올 칸이 없으면 남은 차는 어떻게 보내도 제 칸에 들어간다 - 나머지는 빠르게 자동 주차
  const rest = finish(game)
  for (const m of rest) done = animate(m.lane, m.color, m.events, now, AUTO_SPEED)
  if (game.won || game.over) playMs = now - playStart // 걸린 시간은 마지막으로 누른 때(자동 주차가 시작된 때)까지
  if (game.won) win(done)
  else if (game.over && is90()) {
    endAt = done
    pendingRestartAt = done + 900
    stuck = false
    say(t('막혔어요. 같은 판을 처음부터 다시 합니다'))
  } else if (game.over) lose(done)
  else {
    stuck = res.stuck
    say(stuck ? t('갈 곳이 없어요. 되돌리거나 자리를 더하세요') : res.to === 'bay' ? t('주차했어요') : t('임시 주차에 세웠어요'))
  }
  showBar()
  save()
  dirty = true
}

function shake(i, now) {
  shakes.set(i, now)
  shakeEl(canvas)
  Sound.play('bad')
  if (Sound.on) navigator.vibrate?.(30)
  say(game.pos[i] >= game.board.lanes[i].length ? t('빈 줄이에요') : t('갈 곳이 없어요'))
  dirty = true
}

function doUndo() {
  if (!playing()) return
  if (!undo(game)) {
    if (game.history.length && game.undos <= 0) say(t('되돌리기를 다 썼어요'))
    return
  }
  if (is90()) {
    run90.penalties += SCORE90.help
    run90.stagePerfect = false
  }
  pendingRestartAt = 0
  hintAt = null
  stuck = !hasMove(game)
  syncView()
  Sound.play('undo')
  say(t('한 수 되돌렸어요. 되돌리기 {n}번 남음', { n: game.undos }))
  showBar()
  save()
}

function doAdd() {
  if (!playing() || !addSpot(game)) return
  if (is90()) {
    run90.penalties += SCORE90.help
    run90.stagePerfect = false
  }
  pendingRestartAt = 0
  flushView()
  view.wait.push(null)
  hintAt = null
  stuck = false
  Sound.play('add')
  say(t('임시 주차를 한 자리 늘렸어요'))
  showBar()
  save()
  dirty = true
}

function doHint() {
  if (!playing()) return
  if (game.maxHints === 0) return say(t('이 단계는 힌트가 없어요'))
  const res = useHint(game)
  if (!res) return
  const now = performance.now()
  if (res.stuck) {
    const text = res.aborted ? t('길을 못 찾았어요') : t('이대로는 못 풀어요')
    fx.push({ kind: 'banner', t0: now, dur: 1800, text, sub: canRescue(game) ? t('되돌리거나 자리를 더해 보세요') : t('다시 해 보세요') })
    say(canRescue(game) ? t('{text}. 되돌리거나 자리를 더해 보세요 (힌트는 줄지 않았어요)', { text }) : t('{text}. 처음부터 다시 해 보세요 (힌트는 줄지 않았어요)', { text }))
    dirty = true
    return
  }
  if (is90()) {
    run90.penalties += SCORE90.help
    run90.stagePerfect = false
  }
  hintAt = { lane: res.lane, t0: Math.max(now, busyUntil) }
  Sound.play('hint')
  say(t('{n}번 줄 맨 앞 차를 보내 보세요', { n: res.lane + 1 }))
  showBar()
  save()
  dirty = true
}

function win(at) {
  endAt = at
  stuck = false
  const perfect = helpUsed(game) === 0
  if (is90()) {
    const bonus = clearBonus90(game.level, perfect && run90.stagePerfect)
    run90.banked += progress90(game) + bonus
    pendingNextAt = at
    logEvent('clear')
    setTimeout(() => Sound.play('clear'), Math.max(0, at - performance.now()) + 120)
    fx.push({ kind: 'text', t0: at, dur: 1000, x: W / 2, y: H - 40, text: t('{n}단계 통과! +{bonus}점', { n: game.level, bonus }) })
    say(t('{n}단계 통과! 다음 단계로 갑니다', { n: game.level }))
    return
  }
  if (!rival) {
    const best = store.read(BEST_KEY, 0)
    if (!(best >= game.level)) store.write(BEST_KEY, game.level)
    logEvent('clear')
  }
  if (rival) {
    verdict = compareVs(myRecord(), rival)
    track(`parking_vs_${verdict > 0 ? 'win' : verdict < 0 ? 'lose' : 'tie'}`)
  }
  const banner = rival ? VERDICT[verdict]() : perfect ? t('완벽해요!') : t('통과!')
  fx.push({ kind: 'banner', t0: at + 150, dur: 1300, text: banner })
  setTimeout(() => {
    if (rival && verdict < 0) return Sound.play('over')
    Sound.play('clear')
    celebrate(confetti, { duration: perfect ? 2200 : 1500 })
  }, Math.max(0, at - performance.now()) + 180)
  say(rival ? `${banner} ${t('나 {me} · 친구 {them}', { me: shortRecord(myRecord()), them: shortRecord(rival) })}` : t('{n}단계 통과! 화면을 누르면 다음 단계', { n: game.level }))
}

// 90초가 끝났다. 부분 진행까지 점수로 세고 90초 리그에 올린다 (여유모드는 글로벌 제외)
function finish90(now) {
  if (!run90 || run90.finished) return
  run90.finished = true
  pendingNextAt = 0
  pendingRestartAt = 0
  hintAt = null
  stuck = false
  flushView()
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
  if (finalScore >= SCORE90.car) {
    if (run90.easy && !shell.isEasy()) {
      shell.saveLocalRank('90s', { score: finalScore, display: t('{n}점', { n: num(finalScore) }), label: t('여유모드') })
    } else hall.offer('90s', finalScore)
  }
  showBar()
  dirty = true
}

/* ---------- 친구 도전 ---------- */

const VERDICT = { 1: () => t('이겼어요!'), 0: () => t('비겼어요'), [-1]: () => t('졌어요') }
// 이 판 내 기록 (도전 링크에 담는 것)
const myRecord = () => ({ level: game.level, ms: playMs, help: helpUsed(game) })
const seconds = (ms) => (ms / 1000).toFixed(1)
// "42.3초 · 도움 1" (통과 화면처럼 좁은 곳)
const shortRecord = (r) => [t('{s}초', { s: seconds(r.ms) }), r.help && t('도움 {n}', { n: r.help })].filter(Boolean).join(' · ')

// 판 위 막대: 친구 기록과 '내 단계로'
function showRival() {
  vsBox.hidden = !rival
  if (rival) {
    const help = rival.help ? t('도움 {n}번', { n: rival.help }) : t('도움 없이')
    $('#vs-text').textContent = t('친구 기록 {s}초 · {help}. 이겨 보세요!', { s: seconds(rival.ms), help })
  }
  showMode()
}

// 도전을 마치고 하던 단계로 돌아간다
function leaveRival() {
  rival = null
  verdict = 0
  mode = 'practice'
  showRival()
  start(loadPractice())
  if (!askResume()) sayLevel()
}

// 연습·친구 도전에서 도움을 다 쓰고 막혔다
function lose(at) {
  endAt = at
  hintAt = null
  stuck = false
  logEvent('over')
  setTimeout(() => {
    Sound.play('over')
    if (Sound.on) navigator.vibrate?.([60, 40, 60])
  }, Math.max(0, at - performance.now()))
  say(t('막혔어요. 화면을 누르면 이 단계를 처음부터'))
}

// 이 단계부터 바뀌는 규칙 - 단계 규칙(logic.js levelSpec)을 바로 앞 단계와 견줘서 찾는다
function news(level) {
  if (level <= 1) return ''
  const spec = is90() ? levelSpec90 : levelSpec
  const now = spec(level)
  const before = spec(level - 1)
  const changes = []
  if (now.lanes !== before.lanes) changes.push(t('줄 {n}개', { n: now.lanes }))
  if (now.open !== before.open) changes.push(t('열린 칸 {n}개', { n: now.open }))
  if (now.wait !== before.wait) changes.push(t('임시 주차 {n}자리', { n: now.wait }))
  if (now.extra !== before.extra) changes.push(now.extra ? t('자리 더하기 {n}번', { n: now.extra }) : t('자리 더하기 없음'))
  if (now.undos !== before.undos) changes.push(t('되돌리기 {n}번', { n: now.undos }))
  if (now.hints !== before.hints) changes.push(now.hints ? t('힌트 {n}번', { n: now.hints }) : t('힌트 없음'))
  if (now.bays - now.colors > 0 && before.bays === before.colors) changes.push(t('같은 색 칸이 또 와요'))
  if (before.hard > 0 && now.hard > before.hard) changes.push(t('더 엉킨 판'))
  if (changes.length) return changes.join(' · ')
  if (now.colors !== before.colors) return t('색이 {n}가지예요', { n: now.colors })
  return ''
}

// 단계가 열리면 가운데에 잠깐 알린다 - 규칙이 바뀌는 단계만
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
    else if (game.moves > 0 || game.over) restartStage90()
    return
  }
  start(restart(game))
  say(t('{n}단계 처음부터', { n: game.level }))
}

const sayLevel = () => say(t('{n}단계', { n: game.level }))

function start(next, { keepStarted = false } = {}) {
  game = next
  share.hide()
  playStart = 0
  playMs = 0
  started = keepStarted ? started : !is90()
  pendingNextAt = 0
  pendingRestartAt = 0
  cursor = -1
  shakes = new Map()
  fx = []
  hintAt = null
  stuck = !game.won && !hasMove(game)
  endAt = 0
  againUntil = 0
  againBtn.textContent = t('다시')
  syncView()
  if (!is90()) save()
  showBar()
  showMode()
  announce()
  dirty = true
  if (!is90()) {
    const level = game.level + 1
    ;(window.requestIdleCallback ?? setTimeout)(() => prepare(level))
  }
}

// 연습 다 푼 판은 다음 단계로 저장한다. 90초·친구 도전은 저장하지 않는다
function save() {
  if (is90() || rival) return
  if (trial) {
    if ((game.won ? game.level + 1 : game.level) <= savedLevel) return
    trial = false
  }
  if (game.won) store.write(SAVE_KEY, freshSnapshot(game.level + 1))
  else if (game.over) store.write(SAVE_KEY, freshSnapshot(game.level))
  else store.write(SAVE_KEY, snapshot(game))
}

function setMode(next) {
  if (rival) {
    if (next === 'practice') return leaveRival()
    rival = null
    verdict = 0
    vsBox.hidden = true
  } else {
    if (next === mode) return
    if (!is90()) save()
  }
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
  for (const [m, btn] of Object.entries(modeBtns)) btn.setAttribute('aria-pressed', String(m === (rival ? 'practice' : mode)))
  clockBox.hidden = !rival
  ninetyBox.hidden = !is90()
  shownClock = ''
}

// 시계 칸: 친구와 겨룰 때만 첫 수부터 걸린 시간
function showClock(now) {
  if (!rival) return
  const text = seconds(!playStart ? 0 : game.won || game.over ? playMs : now - playStart)
  if (text === shownClock) return
  shownClock = text
  clockBox.textContent = t('⏱ {s}초', { s: text })
  clockBox.classList.remove('low')
}

document.addEventListener('visibilitychange', () => {
  if (!is90() || !started || run90?.finished) return
  if (document.hidden) pauseNinety(ninety, performance.now())
  else startNinety(ninety, performance.now())
})

/* ---------- 다시 왔을 때: 지난번 단계부터 이어서 할지 묻기 ---------- */

function askResume() {
  if (is90() || rival || game.level <= 1) return false
  const best = store.read(BEST_KEY, 0)
  $('#ask-title').textContent = t('지난번 {n}단계까지 했어요', { n: game.level })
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
  tapLane(laneAt(x, y))
})

againBtn.addEventListener('click', () => {
  if (asking()) return
  const now = performance.now()
  // 몇 수 둔 판은 한 번 더 눌러야 처음부터 (잘못 눌러 판을 날리지 않게)
  if (started && game.moves > 0 && !game.won && !game.over && !(is90() && run90?.finished) && now > againUntil) {
    againUntil = now + AGAIN_MS
    againBtn.textContent = t('한 번 더')
    setTimeout(() => {
      if (performance.now() >= againUntil) againBtn.textContent = t('다시')
    }, AGAIN_MS)
    return
  }
  retry()
})
$('#vs-leave').addEventListener('click', () => rival && leaveRival())
modeBtns['90s'].addEventListener('click', () => setMode('90s'))
modeBtns.practice.addEventListener('click', () => setMode('practice'))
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
  const n = game.board.lanes.length
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.code]
  if (step && playing()) {
    e.preventDefault() // 화면이 밀리지 않게
    cursor = cursor === -1 ? 0 : (((cursor + step) % n) + n) % n
    const left = game.board.lanes[cursor].length - game.pos[cursor]
    say(left ? t('{n}번 줄, 차 {m}대', { n: cursor + 1, m: left }) : t('{n}번 줄, 비었어요', { n: cursor + 1 }))
    dirty = true
    return
  }
  // 숫자 1~5: 그 줄을 바로 누른다
  const digit = /^Digit([1-9])$/.exec(e.code)
  if (digit && !e.repeat && Number(digit[1]) <= n) return tapLane(Number(digit[1]) - 1)
  if ((e.code === 'Enter' || e.code === 'Space') && !onControl) {
    e.preventDefault()
    if (proceed()) return
    if (cursor === -1) cursor = 0
    tapLane(cursor)
  }
})

function showBar() {
  levelBox.textContent = t('{n}단계', { n: game.level })
  leftBox.textContent = t('남은 차 {n}', { n: game.total - game.parked })
  undoBtn.textContent = t('되돌리기 {n}', { n: game.undos })
  const off = !playing()
  undoBtn.disabled = off || game.undos <= 0 || !game.history.length
  addBtn.textContent = t('자리 더하기 {n}', { n: game.extra })
  addBtn.disabled = off || game.extra <= 0
  hintBtn.textContent = t('힌트 {n}', { n: game.hints })
  hintBtn.disabled = off || game.hints <= 0
  marksBtn.setAttribute('aria-pressed', String(marks))
  if (is90()) ninetyBar.update(ninety, performance.now(), t('{n}점', { n: num(run90?.finished ? finalScore : score90Now()) }))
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

const ease = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : p * p * (3 - 2 * p))
const clamp01 = (p) => Math.max(0, Math.min(1, p))

// 색마다 다른 무늬 (색이 헷갈리는 사람을 위해). (x, y) 가운데, s 크기
function drawMark(c, x, y, s) {
  ctx.fillStyle = BRIGHT[c] ? 'rgba(40, 30, 20, 0.6)' : 'rgba(255, 255, 255, 0.85)'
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
    default: ctx.arc(x - s * 0.35, y, s * 0.26, 0, Math.PI * 2); ctx.arc(x + s * 0.35, y, s * 0.26, 0, Math.PI * 2); ctx.fill() // 점 둘
  }
}

/**
 * 위에서 내려다본 차 한 대 (앞이 위). (x, y) 왼쪽 위, 크기 CW×CH 를 s 배.
 */
function drawCar(x, y, color, s = 1) {
  const w = CW * s
  const h = CH * s
  // 그림자
  roundRect(x + 1.5, y + 3, w, h, w * 0.3)
  ctx.fillStyle = LOOK.shadow
  ctx.fill()
  // 바퀴 (몸통 옆으로 살짝 나온다)
  ctx.fillStyle = LOOK.wheel
  for (const wy of [0.17, 0.66]) {
    roundRect(x - 2 * s, y + h * wy, 4 * s, h * 0.17, 1.5)
    ctx.fill()
    roundRect(x + w - 2 * s, y + h * wy, 4 * s, h * 0.17, 1.5)
    ctx.fill()
  }
  // 몸통
  roundRect(x, y, w, h, w * 0.3)
  ctx.fillStyle = COLORS[color]
  ctx.fill()
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)'
  ctx.lineWidth = 1
  ctx.stroke()
  // 앞유리·지붕·뒷유리
  ctx.fillStyle = LOOK.glass
  roundRect(x + w * 0.15, y + h * 0.2, w * 0.7, h * 0.18, 4 * s)
  ctx.fill()
  roundRect(x + w * 0.2, y + h * 0.76, w * 0.6, h * 0.1, 3 * s)
  ctx.fill()
  ctx.fillStyle = LOOK.roof
  roundRect(x + w * 0.18, y + h * 0.42, w * 0.64, h * 0.3, 5 * s)
  ctx.fill()
  // 전조등
  ctx.fillStyle = LOOK.light
  for (const lx of [0.22, 0.78]) {
    ctx.beginPath()
    ctx.arc(x + w * lx, y + h * 0.06, w * 0.08, 0, Math.PI * 2)
    ctx.fill()
  }
  if (marks) drawMark(color, x + w / 2, y + h * 0.57, w * 0.26)
}

// 주차 칸 하나: 색 테두리 + 옅은 색 바닥 + 자리 금. count 대가 앉아 있다
function drawBay(x, y, color, count) {
  roundRect(x, y, BAY_W, BAY_H, 12)
  ctx.fillStyle = LOOK.lot
  ctx.fill()
  ctx.save()
  ctx.globalAlpha = 0.2
  ctx.fillStyle = COLORS[color]
  ctx.fill()
  ctx.restore()
  ctx.strokeStyle = COLORS[color]
  ctx.lineWidth = 3
  ctx.stroke()
  // 자리 금 (흰 점선)
  ctx.strokeStyle = LOOK.stall
  ctx.lineWidth = 1.5
  ctx.setLineDash([4, 4])
  ctx.beginPath()
  ctx.moveTo(x + BAY_W / 2, y + 8)
  ctx.lineTo(x + BAY_W / 2, y + BAY_H - 8)
  ctx.moveTo(x + 8, y + BAY_H / 2)
  ctx.lineTo(x + BAY_W - 8, y + BAY_H / 2)
  ctx.stroke()
  ctx.setLineDash([])
  for (let s = 0; s < count; s++) drawCar(x + GAP + (s % 2) * (CW + GAP), y + GAP + Math.floor(s / 2) * (CH + GAP), color)
}

function drawBays(now) {
  for (let k = 0; k < view.bays.length; k++) {
    const b = view.bays[k]
    const x = bayX(k)
    if (!b) {
      // 더 들어올 칸이 없는 자리
      roundRect(x, BAY_Y, BAY_W, BAY_H, 12)
      ctx.strokeStyle = LOOK.line
      ctx.lineWidth = 1.5
      ctx.setLineDash([6, 5])
      ctx.stroke()
      ctx.setLineDash([])
      continue
    }
    const a = arrives.get(k)
    const p = a === undefined ? 1 : ease((now - a.t0) / a.dur)
    ctx.save()
    ctx.globalAlpha = p
    drawBay(x, BAY_Y - (1 - p) * 34, game.board.queue[b.q], b.count)
    ctx.restore()
  }
  // 다 차서 위로 빠져나가는 칸
  for (const g of ghosts) {
    const p = clamp01((now - g.t0) / g.dur)
    ctx.save()
    ctx.globalAlpha = 1 - p
    drawBay(bayX(g.k), BAY_Y - ease(p) * 60, g.color, SPOTS)
    ctx.restore()
  }
}

// '다음' 줄: 앞으로 들어올 칸 색을 순서대로 전부 (첫 칸은 크게), 오른쪽에 임시 주차 몇 자리 찼는지
function drawInfo() {
  const q = view.next
  const queue = game.board.queue
  const used = view.wait.filter((c) => c !== null).length
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'right'
  ctx.font = `700 13px ${FONT}`
  ctx.fillStyle = used >= view.wait.length ? '#c0443a' : used >= view.wait.length - 1 ? LOOK.gold : LOOK.soft
  const waitText = t('임시 주차 {a}/{b}', { a: used, b: view.wait.length })
  ctx.fillText(waitText, W - 16, INFO_Y)
  const right = W - 16 - ctx.measureText(waitText).width - 10 // 칸 색을 그릴 수 있는 오른쪽 끝
  ctx.textAlign = 'left'
  ctx.fillStyle = LOOK.soft
  if (q >= queue.length) return ctx.fillText(t('마지막 칸'), 16, INFO_Y)
  const label = t('다음')
  ctx.fillText(label, 16, INFO_Y)
  let x = 16 + ctx.measureText(label).width + 8
  // 첫 칸은 크게, 나머지는 남은 폭에 맞춰 (늘 다 보여야 따져서 풀 수 있다)
  const rest = queue.length - q - 1
  const small = rest ? Math.min(13, (right - x - 25) / rest - 3) : 0
  for (let k = q; k < queue.length; k++) {
    const big = k === q
    const w = big ? 22 : small
    const h = big ? 15 : 11
    roundRect(x, INFO_Y - h / 2, w, h, Math.min(4, w / 2))
    ctx.fillStyle = COLORS[queue[k]]
    ctx.fill()
    if (marks) drawMark(queue[k], x + w / 2, INFO_Y, h * 0.36)
    x += w + 3
  }
}

// 줄 뒤쪽 차: 작은 막대 (높이 h)
function drawMini(x, y, color, h) {
  roundRect(x + 3, y, CW - 6, h, Math.min(4, h / 2))
  ctx.fillStyle = COLORS[color]
  ctx.fill()
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.16)'
  ctx.lineWidth = 1
  ctx.stroke()
  if (marks && h >= 8) drawMark(color, x + CW / 2, y + h / 2, h * 0.42)
}

function drawWait() {
  const step = waitStep()
  const x0 = W / 2 - (view.wait.length * step) / 2 - 4
  roundRect(x0, WAIT_Y, view.wait.length * step + 8, WAIT_H, 12)
  ctx.fillStyle = LOOK.lot
  ctx.fill()
  const used = view.wait.filter((c) => c !== null).length
  if (used >= view.wait.length - 1) {
    ctx.fillStyle = LOOK.danger
    ctx.globalAlpha = used >= view.wait.length ? 1 : 0.55
    ctx.fill()
    ctx.globalAlpha = 1
  }
  for (let j = 0; j < view.wait.length; j++) {
    const [x, y] = waitXY(j)
    roundRect(x - 2, y - 2, CW + 4, CH + 4, 9)
    ctx.strokeStyle = LOOK.line
    ctx.lineWidth = 1.2
    ctx.setLineDash([3, 3])
    ctx.stroke()
    ctx.setLineDash([])
    if (view.wait[j] !== null) drawCar(x, y, view.wait[j])
  }
}

function drawLanes(now) {
  const lanes = game.board.lanes
  const hinting = hintAt && now >= hintAt.t0 && now - hintAt.t0 < HINT_MS ? hintAt : null
  for (let i = 0; i < lanes.length; i++) {
    const lx = laneX(i)
    const lw = laneW()
    // 길
    roundRect(lx + 3, LANE_Y - 14, lw - 6, H - LANE_Y + 6, 12)
    ctx.fillStyle = LOOK.road
    ctx.fill()
    // 나가는 쪽 표시 (위로 세모)
    ctx.beginPath()
    ctx.moveTo(lx + lw / 2, LANE_Y - 11)
    ctx.lineTo(lx + lw / 2 - 5, LANE_Y - 4)
    ctx.lineTo(lx + lw / 2 + 5, LANE_Y - 4)
    ctx.closePath()
    ctx.fillStyle = LOOK.line
    ctx.fill()
    const pos = view.pos[i]
    const left = lanes[i].length - pos
    if (!left) continue
    // 앞차가 막 빠졌으면 남은 차가 한 자리씩 앞으로 미끄러진다 (k 번째 차: 예전 k+1 자리 → 지금 k 자리)
    const sl = slides.get(i)
    const p = sl === undefined ? 1 : ease((now - sl.t0) / sl.dur)
    const yOf = (k) => laneY(k + 1, left + 1) + (laneY(k, left) - laneY(k + 1, left + 1)) * p
    const sh = shakes.get(i)
    const shakeX = sh === undefined ? 0 : Math.sin(clamp01((now - sh) / SHAKE_MS) * Math.PI * 6) * 5 * (1 - clamp01((now - sh) / SHAKE_MS))
    const x = carX(i)
    const mh = miniPitch(left) - 3
    for (let k = left - 1; k >= FULL; k--) drawMini(x, yOf(k), lanes[i][pos + k], mh)
    for (let k = Math.min(left, FULL) - 1; k >= 0; k--) drawCar(x + (k === 0 ? shakeX : 0), yOf(k), lanes[i][pos + k])
    // 힌트: 그 줄 맨 앞 차가 금빛으로
    if (hinting && hinting.lane === i) {
      const pulse = 0.5 + 0.5 * Math.sin(((now - hinting.t0) / 260) * Math.PI)
      const [x, y] = laneXY(i, 0)
      roundRect(x - 4, y - 4, CW + 8, CH + 8, 12)
      ctx.strokeStyle = LOOK.glow
      ctx.lineWidth = 4 + pulse * 3
      ctx.stroke()
    }
    // 자판으로 고른 줄: 아래 밑줄
    if (i === cursor && document.activeElement === canvas) {
      roundRect(lx + 10, H - 10, lw - 20, 4, 2)
      ctx.fillStyle = LOOK.ink
      ctx.fill()
    }
  }
}

function drawFlyers(now) {
  for (const f of flyers) {
    const p = f.dur ? ease((now - f.t0) / f.dur) : 1
    drawCar(f.x0 + (f.x1 - f.x0) * p, f.y0 + (f.y1 - f.y0) * p - Math.sin(p * Math.PI) * 10, f.color)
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
      // 가운데 큰 글자: 커지며 나타났다 흐려진다
      ctx.globalAlpha = p < 0.15 ? p / 0.15 : p > 0.75 ? (1 - p) / 0.25 : 1
      const s = 0.85 + 0.15 * ease(p / 0.15)
      const boxH = f.sub ? 92 : 64
      roundRect(24, H / 2 - boxH / 2, W - 48, boxH, 16)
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
        ctx.font = `600 14px ${FONT}`
        ctx.fillText(f.sub, W / 2, H / 2 + 22)
      }
    }
    ctx.globalAlpha = 1
  }
}

// 작은 알약 글씨 (임시 주차 위에 띄운다)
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

// 판을 덮는 화면 (시작 전·통과·끝): 큰 제목, 작은 설명, 누르라는 글자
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
  if (since < 0) return
  const fade = clamp01((since - (game.won && !is90() ? END_MS : 300)) / 250)
  if (fade <= 0) return
  const ready = since > END_MS
  if (is90() && run90?.finished) {
    return cover(fade, t('{n}점', { n: num(finalScore) }), t('90초 끝 · {n}단계까지', { n: game.level }), ready && t('눌러서 한 번 더'), LOOK.gold)
  }
  if (game.over) {
    return cover(fade, t('막혔어요'), t('같은 판을 처음부터 다시 합니다'), ready && t('눌러서 다시'), LOOK.soft)
  }
  if (rival) {
    const note = t('나 {me} · 친구 {them}', { me: shortRecord(myRecord()), them: shortRecord(rival) })
    return cover(fade, VERDICT[verdict](), note, ready && (verdict > 0 ? t('눌러서 내 단계로 →') : t('눌러서 다시 도전')), verdict > 0 ? LOOK.gold : LOOK.soft)
  }
  cover(fade, t('{n}단계 통과', { n: game.level }), clearNote(), ready && t('눌러서 다음 단계 →'), LOOK.gold)
}

// 통과 화면·공유 카드의 한 줄: "12.4초 만에 · 차 24대 · 도움 없이"
function clearNote() {
  const used = { undos: game.maxUndos - game.undos, hints: game.maxHints - game.hints }
  const helped = [used.undos && t('되돌리기 {n}', { n: used.undos }), game.added && t('자리 더하기'), used.hints && t('힌트 {n}', { n: used.hints })].filter(Boolean)
  const took = playMs ? [t('{s}초 만에', { s: seconds(playMs) })] : []
  return [...took, t('차 {n}대', { n: game.total }), ...(helped.length ? helped : [t('도움 없이')])].join(' · ')
}

// 공유 카드에 넣을 그림: 이 단계에 나온 색의 차를 주차장에 한 줄씩 가지런히 (늘 밝은 색으로 - 카드가 밝은 바탕이라)
function boardShot() {
  const n = game.colors
  const perRow = Math.min(5, n)
  const rows = Math.ceil(n / perRow)
  const cell = CW + 16
  const pad = 16
  const w = perRow * cell + pad * 2
  const h = rows * (CH + 22) + pad * 2
  const cv = document.createElement('canvas')
  cv.width = w * 3
  cv.height = h * 3
  const keep = [ctx, LOOK]
  try {
    ctx = cv.getContext('2d')
    ctx.setTransform(3, 0, 0, 3, 0, 0)
    LOOK = LIGHT
    roundRect(0, 0, w, h, 16)
    ctx.fillStyle = LIGHT.lot
    ctx.fill()
    for (let c = 0; c < n; c++) {
      const r = Math.floor(c / perRow)
      const inRow = r === rows - 1 ? n - r * perRow : perRow
      const x = (w - inRow * cell) / 2 + (c - r * perRow) * cell + 8
      const y = pad + r * (CH + 22) + 6
      // 자리 금
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(x - 8, y - 4)
      ctx.lineTo(x - 8, y + CH + 6)
      ctx.moveTo(x + CW + 8, y - 4)
      ctx.lineTo(x + CW + 8, y + CH + 6)
      ctx.stroke()
      drawCar(x, y, c)
    }
  } finally {
    ;[ctx, LOOK] = keep // 그리다 실패해도 게임 화면은 원래 캔버스로
  }
  return cv
}

function draw(now) {
  ctx.clearRect(0, 0, W, H)
  if (!started) {
    cover(1, t('90초 게임'), t('1단계부터 · 차 12대 · 점수로 겨뤄요'), t('눌러서 시작'), LOOK.gold)
    return
  }
  drawBays(now)
  drawInfo()
  drawWait()
  drawLanes(now)
  drawFlyers(now)
  drawFx(now, 'text')
  if ((is90() && run90?.finished) || (!is90() && (game.won || game.over))) drawEnd(now)
  else if (stuck && now >= busyUntil) pill(t('갈 곳이 없어요 · 되돌리기나 자리 더하기'), WAIT_Y + WAIT_H / 2 - 13)
  else if (game.moves === 0 && game.level === 1) pill(t('줄 맨 앞 차를 누르세요'), WAIT_Y + WAIT_H / 2 - 13)
  drawFx(now, 'banner')
}

/* ---------- 돌리기 ---------- */

function frame(now) {
  if (!is90() && game.won && !share.shown && now - endAt > END_MS) {
    // 링크에 내 기록을 담는다 - 받은 사람은 같은 판으로 이 기록과 겨룬다
    share.show({
      mode: 'practice',
      headline: t('{n}단계 통과', { n: game.level }),
      detail: clearNote(),
      shot: boardShot,
      query: `vs=${encodeVs(myRecord())}`,
      taunt: rival && verdict > 0 ? t('친구 기록 깼다! 다시 덤빌래?') : t('같은 판으로 덤벼 봐. 이 기록 넘을 수 있어?'),
    })
  }
  if (is90()) {
    ninetyBar.update(ninety, now, t('{n}점', { n: num(run90?.finished ? finalScore : score90Now()) }))
    if (started && !run90.finished && remainingMs(ninety, now) <= 0) finish90(now)
    else if (pendingNextAt && now >= pendingNextAt) advance90()
    else if (pendingRestartAt && now >= pendingRestartAt) restartStage90()
  }
  showClock(now)
  const ran = runOps(now)
  if (flyers.length) flyers = flyers.filter((f) => now - f.t0 < f.dur)
  for (const [i, m] of slides) if (now - m.t0 >= m.dur) slides.delete(i)
  if (ghosts.length) ghosts = ghosts.filter((g) => now - g.t0 < g.dur)
  for (const [k, m] of arrives) if (now - m.t0 >= m.dur) arrives.delete(k)
  if (fx.length) fx = fx.filter((f) => now - f.t0 < f.dur)
  for (const [i, t0] of shakes) if (now - t0 >= SHAKE_MS) shakes.delete(i)
  const hinting = hintAt && now - hintAt.t0 < HINT_MS
  if (hintAt && !hinting) hintAt = null
  const ending = ((is90() && run90?.finished) || (!is90() && (game.won || game.over))) && now - endAt < END_MS + 300
  // 움직이는 게 있으면 매번, 없으면 바뀐 때만 그린다. 움직임이 막 끝난 프레임도 한 번 더 그린다
  const moving = ran || ops.length > 0 || flyers.length > 0 || slides.size > 0 || ghosts.length > 0 || arrives.size > 0 || fx.length > 0 || shakes.size > 0 || !!hinting || ending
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
if (is90()) {
  run90 = { banked: 0, penalties: 0, stagePerfect: true, easy: false, extended: false, finished: false }
  ninety = createNinety()
}
start(game)
hall.show('90s')
if (is90()) say(t('90초 게임. 화면을 누르면 시작'))
if (rival) {
  showRival()
  track('parking_vs_open')
  say(t('친구 도전! {n}단계에서 친구 기록 {s}초를 이겨 보세요', { n: rival.level, s: seconds(rival.ms) }))
}
if (!jumped && !is90()) askResume()
requestAnimationFrame(frame)
mountAd()
