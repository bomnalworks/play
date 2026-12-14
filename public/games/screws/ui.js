// 봄날 나사 풀기 - 화면·입력·소리 (규칙은 logic.js)
//
// 지금 단계와 하던 판, 최고 기록, 무늬 설정은 이 브라우저(localStorage)에만 남는다.
import { track, store } from '../../js/browser.js'
import { createSound, bindSoundButton, FANFARE, GO, TIME_UP } from '../../js/sound.js'
import { celebrate, calm } from '../../js/celebrate.js'
import { createShare } from '../../js/share.js'
import { createHall } from '../../js/scores.js'
import { createShell } from '../../js/shell.js'
import { popBadge, shakeEl } from '../../js/fx.js'
import { createRun } from '../../js/progress.js'
import { makeT } from '../../js/lang.js'
import * as dicts from './strings.js'
import { createTimer, startTimer, pauseTimer, timerMs } from '../../js/timer.js'
import {
  PER_BOX, BOXES, R, FW, FH, MAX_LEVEL, levelSpec, createGame, restart, unscrew, undo, addSlot, covered,
  placed, swingRoom, warm, decided, autoPick, SLOTS_MAX, SLOTS_START, SLOT_EVERY, snapshot, freshSnapshot, restore, timeLimit, BOX_BONUS, expire,
} from './logic.js'

// 보통·전문가(시간 제한) 모드는 단계를 따로 이어 간다. 판은 같다
const SAVE_KEYS = { normal: 'bomnal-screws-save-v1', expert: 'bomnal-screws-expert-v1' }
// 모드별로 깬 가장 높은 단계 - 1단계부터 다시 해도 남는다
const BEST_KEYS = { normal: 'bomnal-screws-best-v1', expert: 'bomnal-screws-expert-best-v1' }
// 받침 더하기는 단계마다 주지 않고 모드별로 모아 둔다 (SLOT_EVERY 단계마다 하나, SLOTS_MAX 개까지)
const SLOT_KEYS = { normal: 'bomnal-screws-slots-v1', expert: 'bomnal-screws-expert-slots-v1' }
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

// 나사 8색 - 봄날웍스 산호·호박색을 앞에 두고 서로 잘 갈리는 색을 붙인다
const COLORS = ['#de5b33', '#3e7cc6', '#e9b62b', '#3f9a55', '#8457c2', '#e0609a', '#1fa3a0', '#7a4e32']
const BRIGHT = COLORS.map((hex) => {
  const v = parseInt(hex.slice(1), 16)
  return ((v >> 16) & 255) * 0.299 + ((v >> 8) & 255) * 0.587 + (v & 255) * 0.114 > 150
})
const FONT = 'Pretendard, "Malgun Gothic", sans-serif'

// 판 색 6가지 (비치는 판 - 아래 나사가 흐리게 보인다)
const LIGHT = {
  plates: ['#f2c3a4', '#b9d8c2', '#c4d0ee', '#ecd394', '#d9c2e8', '#efbdc6'], plateAlpha: 0.8, plateEdge: 'rgba(60, 45, 35, 0.35)',
  hole: 'rgba(60, 45, 35, 0.45)', box: '#efe4cf', boxEdge: '#cbb89a', slot: 'rgba(60, 45, 35, 0.16)', tray: '#e9dfcd',
  ink: '#3a322c', soft: '#6b5f55', shade: 'rgba(247, 244, 237, 0.92)', gold: '#a8781e', line: '#cfc2ad', socket: 'rgba(30, 20, 15, 0.55)',
}
const DARK = {
  plates: ['#7a4a35', '#3f6a4f', '#45568a', '#7a6630', '#5f4a7a', '#7a4652'], plateAlpha: 0.78, plateEdge: 'rgba(255, 245, 230, 0.25)',
  hole: 'rgba(0, 0, 0, 0.5)', box: '#3a322c', boxEdge: '#5a4e44', slot: 'rgba(255, 245, 230, 0.12)', tray: '#2c2621',
  ink: '#ede6da', soft: '#b5a99a', shade: 'rgba(30, 26, 22, 0.92)', gold: '#e0b35a', line: '#4a4038', socket: 'rgba(0, 0, 0, 0.55)',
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
const modeBtns = { normal: $('#mode-normal'), expert: $('#mode-expert') }
const clockBox = $('#clock')

const Sound = createSound(SOUND_KEY, TUNES)
const share = createShare({ wrap: canvas.parentElement, game: t('봄날 나사 풀기'), path: '/games/screws/' })
// 명예의 전당: 보통 리그(all)·전문가 리그(expert). 1단계부터 이어 온 통과 단계, 같으면 걸린 시간 (/js/progress.js)
const hall = createHall('screws')
const shell = createShell({ gameId: 'screws' })
const stageLimit = (lv) => Math.ceil(timeLimit(lv) * (shell.isEasy() ? 1.35 : 1))
const LEAGUE = { normal: 'all', expert: 'expert' }
const runs = { normal: createRun('bomnal-screws-run-v1'), expert: createRun('bomnal-screws-expert-run-v1') }
let marks = store.read(MARKS_KEY, false) === true
let mode = store.read(MODE_KEY, 'normal') === 'expert' ? 'expert' : 'normal'
const modeTag = () => (mode === 'expert' ? `${t('전문가')} ` : '')
// 방문 통계 이벤트 - 전문가 모드는 이름에 expert 를 넣는다 (screws_start / screws_expert_start …)
const logEvent = (name) => track(mode === 'expert' ? `screws_expert_${name}` : `screws_${name}`)

function load(m) {
  const saved = store.read(SAVE_KEYS[m], null)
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
// 저장된 단계보다 낮은 단계 링크는 '체험' - 저장된 단계를 넘어설 때까지 저장하지 않는다
const savedLevel = store.read(SAVE_KEYS[mode], null)?.level ?? 1
let trial = jumped && savedLevel > asked
let game = jumped ? createGame(asked) : load(mode)
const slots = () => Math.max(0, Math.min(SLOTS_MAX, Number(store.read(SLOT_KEYS[mode], SLOTS_START)) || 0))
// 체험(낮은 단계 링크)으로 할 때는 모아 둔 것을 바꾸지 않는다
const keepSlots = (n) => trial || store.write(SLOT_KEYS[mode], Math.max(0, Math.min(SLOTS_MAX, n)))
game.extra = slots()

// 전문가 모드 시계: '눌러서 시작'으로 판을 가리고, 누른 때부터 잰다 (탭을 가리면 멈춘다)
const timed = () => mode === 'expert'
let started = !timed()
let clock = createTimer()
let bonusMs = 0
let bonused = new Set() // 시간을 더 받은 공구함 (gen) - 되돌렸다 다시 채워도 한 번만
let shownClock = ''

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
  say(t('시작! {s}초 안에 나사 {n}개를 빼세요', { s: stageLimit(game.level), n: game.screws.length }))
  dirty = true
}

const playing = () => started && !game.won && !game.over && !asking()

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
  if (game.moves === 1) logEvent('start')
  Sound.play('twist')
  play(res.events, screwXY(i), now)
  if (game.won) win(now + (calm() ? 0 : FLY_MS + SPIN_MS + 200))
  else if (!autoAt && decided(game)) {
    // 더 고를 것이 없으면 마지막은 알아서 뺀다
    autoAt = now + AUTO_MS
    say(t('이제 남은 나사는 알아서 빠져요'))
  } else if (game.stuck) say(t('받침이 꽉 차서 더 뺄 나사가 없어요. 되돌리거나 받침을 더하세요'))
  else say(t('나사 {left}개 남음', { left: game.screws.filter((s) => !s.out).length }))
  showBar()
  save()
  dirty = true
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
      setTimeout(() => {
        Sound.play('box')
        popBadge(canvas.parentElement, t('🧰 공구함 완성!'), { tone: 'gold' })
      }, quick ? 0 : swapAt - now)
      // 전문가 모드: 공구함 하나를 채울 때마다 시간을 더 준다
      if (timed() && !bonused.has(e.gen)) {
        bonused.add(e.gen)
        bonusMs += BOX_BONUS * 1000
        const at = boxHole(e.box, 1)
        fx.push({ kind: 'text', t0: swapAt, dur: 900, x: at.x, y: at.y + 34, text: t('+{s}초', { s: BOX_BONUS.toFixed(1) }) })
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
  Sound.play('undo')
  say(t('한 수 되돌렸어요. 되돌리기 {n}번 남음', { n: game.undos }))
  showBar()
  save()
  dirty = true
}

function doAdd() {
  if (!playing() || !addSlot(game)) return
  keepSlots(slots() - 1)
  finishAnim()
  Sound.play('add')
  say(t('받침 칸을 하나 더 놓았어요'))
  showBar()
  save()
  dirty = true
}

function win(at) {
  const ranked = runs[mode].win(game.level)
  if (ranked) hall.offer(LEAGUE[mode], ranked, { repeat: true })
  const best = store.read(BEST_KEYS[mode], 0)
  if (!(best >= game.level)) store.write(BEST_KEYS[mode], game.level)
  endAt = at
  pauseTimer(clock, performance.now())
  logEvent('clear')
  const perfect = game.added === 0 && game.undos === game.maxUndos
  fx.push({ kind: 'banner', t0: at + 150, dur: 1300, text: perfect ? t('완벽해요!') : t('통과!') })
  setTimeout(() => {
    Sound.play('clear')
    celebrate(confetti, { duration: perfect ? 2200 : 1500 })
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

function lose(now) {
  endAt = now
  runs[mode].stop()
  finishAnim()
  pauseTimer(clock, now)
  logEvent('over')
  Sound.play('over')
  if (Sound.on) navigator.vibrate?.([60, 40, 60])
  say(t('시간이 다 됐어요. 화면을 누르면 이 단계를 처음부터'))
}

// 이 단계부터 바뀌는 규칙 - 단계 규칙(logic.js levelSpec)을 바로 앞 단계와 견준다
function news(level) {
  if (level <= 1) return ''
  const now = levelSpec(level)
  const before = levelSpec(level - 1)
  const changes = []
  if (now.undos !== before.undos) changes.push(t('되돌리기 {n}번', { n: now.undos }))
  if (now.colors !== before.colors) changes.push(t('색이 {n}가지예요', { n: now.colors }))
  return changes.join(' · ')
}

function announce() {
  if (!started) return
  const sub = news(game.level)
  if (!sub) return
  fx.push({ kind: 'banner', t0: performance.now() + 150, dur: 1900, text: t('{n}단계', { n: game.level }), sub })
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
  if (game.level === 1 && game.moves === 0) keepSlots(SLOTS_START)
  game.extra = slots()
  share.hide()
  queueMicrotask(() => runs[mode].open(game.level, !trial))
  started = !timed()
  clock = createTimer()
  bonusMs = 0
  bonused = new Set()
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
  save()
  showBar()
  showMode()
  announce()
  dirty = true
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

// 누른 순간보다 앞선 프레임 시각이 오면 흐른 시간이 음수가 될 수 있어 0 아래로는 안 내린다
const timeLeft = (now) => Math.max(0, stageLimit(game.level) * 1000 + bonusMs - Math.max(0, timerMs(clock, now)))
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

/* ---------- 버튼·자판 ---------- */

canvas.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return
  const [x, y] = toLogical(e)
  tapScrew(screwAt(x, y))
})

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
  const off = !started || game.won || game.over
  undoBtn.disabled = off || game.undos <= 0 || !game.history.length
  addBtn.textContent = t('받침 더하기 {n}', { n: game.extra })
  addBtn.disabled = off || game.extra <= 0 || game.added > 0
  marksBtn.setAttribute('aria-pressed', String(marks))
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

function drawBoxes(now) {
  for (let b = 0; b < BOXES; b++) {
    const box = game.boxes[b]
    const sw = swaps.get(b)
    const pending = (gen) => (at) => flights.some((f) => f.gen === gen && f.at === at && now < f.t0 + f.dur)
    if (sw && now < sw.t0 + SWAP_MS) {
      const p = clamp01((now - sw.t0) / SWAP_MS)
      // 다 찬 공구함: 위로 빠지며 흐려진다
      drawBox(BOX_X[b], BOX_Y - ease(p) * 30, sw.old.color, PER_BOX, pending(sw.old.gen), 1 - ease(p))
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
  const fade = clamp01((since - (game.won ? END_MS : 300)) / 250)
  if (fade <= 0) return
  const ready = since > END_MS
  if (game.over) return cover(fade, t('시간이 다 됐어요'), t('같은 판을 처음부터 다시 합니다'), ready && t('눌러서 다시'), LOOK.soft)
  cover(fade, t('{n}단계 통과', { n: game.level }), clearNote(now), ready && t('눌러서 다음 단계 →'), LOOK.gold)
}

// 통과 화면·공유 카드의 한 줄: "42번 만에 · 도움 없이", 전문가는 앞에 "12.4초 남기고"
function clearNote(now) {
  const used = game.maxUndos - game.undos
  const helped = [used && t('되돌리기 {n}', { n: used }), game.added && t('받침 더하기')].filter(Boolean)
  const note = [t('{n}번 만에', { n: game.moves }), ...(helped.length ? helped : [t('도움 없이')])].join(' · ')
  return timed() ? `${t('{s}초 남기고', { s: (timeLeft(now) / 1000).toFixed(1) })} · ${note}` : note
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
    // 전문가 모드 시작 전: 판을 가리고 몇 초인지 알려 준다
    const sub = news(game.level)
    const rules = [t('나사 {n}개', { n: game.screws.length }), t('{s}초 안에', { s: stageLimit(game.level) })]
    cover(1, `${modeTag()}${t('{n}단계', { n: game.level })}`, rules.join(' · '), t('눌러서 시작'), LOOK.gold)
    if (sub) {
      ctx.font = `600 13px ${FONT}`
      ctx.fillStyle = LOOK.soft
      ctx.fillText(t('이 단계부터: {rules}', { rules: sub }), W / 2, H / 2 + 88)
    }
    return
  }
  drawBoxes(now)
  drawTray(now)
  drawField(now)
  drawFlights(now)
  drawFx(now, 'text')
  if (game.won || game.over) drawEnd(now)
  else if (game.stuck) pill(t('뺄 나사가 없어요 · 되돌리기나 받침 더하기'), H - 34)
  else if (game.moves === 0 && game.level === 1) pill(t('나사를 눌러 빼세요 · 같은 색 공구함으로 들어가요'), H - 34)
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
  const ending = (game.won || game.over) && now - endAt < END_MS + 300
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
start(game)
if (!jumped) askResume()
requestAnimationFrame(frame)
runs[mode].open(game.level, !trial)
hall.show(LEAGUE[mode])
