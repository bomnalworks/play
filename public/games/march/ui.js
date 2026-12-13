// 봄날 숫자 행진 - 화면·입력·소리 (규칙은 logic.js)
//
// 지금 단계와 최고 기록, 모드는 이 브라우저(localStorage)에만 남는다.
import { track, store } from '../../js/browser.js'
import { createSound, bindSoundButton, FANFARE, GO, TIME_UP } from '../../js/sound.js'
import { celebrate, calm } from '../../js/celebrate.js'
import { createShare } from '../../js/share.js'
import { createHall } from '../../js/scores.js'
import { createRun } from '../../js/progress.js'
import { makeT } from '../../js/lang.js'
import * as dicts from './strings.js'
import {
  W, H, ROAD_L, ROAD_R, SQUAD_Y, RANGE, BOSS_RANGE, GUARD_AHEAD, MAX_LEVEL, LAT_SPEED, LUCK_SEC, EXPERT_SIGHT,
  levelSpec, generate, createGame, restart, step, current, killed, bossHp, cellAt, prepare, speedOf,
} from './logic.js'

// 보통·전문가 모드는 단계를 따로 이어 간다. 길은 같다
const SAVE_KEYS = { normal: 'bomnal-march-save-v1', expert: 'bomnal-march-expert-v1' }
const BEST_KEYS = { normal: 'bomnal-march-best-v1', expert: 'bomnal-march-expert-best-v1' }
const MODE_KEY = 'bomnal-march-mode-v1'
const SOUND_KEY = 'bomnal-march-sound-v1'
const END_MS = 900 // 끝나고 이만큼 지나면 결과 화면이 뜨고, 그때부터 눌러서 넘어간다
const AGAIN_MS = 2500
const STEP = 1 / 120 // 놀이는 이 간격으로 잘게 나눠 돌린다
const DRAG = 1.25 // 손가락을 옮긴 거리보다 부대가 조금 더 움직인다 (폰에서 덜 끌어도 되게)

const FONT = 'Pretendard, "Malgun Gothic", sans-serif'
// 봄날 색: 테라코타·초록·크림
const LIGHT = {
  ground: '#efe6d3', road: '#fbf5e8', edge: '#d9cbb1', dash: '#e6d9bf', ink: '#3a322c', soft: '#6b5f55',
  good: '#2E7D57', goodBg: '#d9eddf', bad: '#CD755E', badBg: '#f7ddd4', luck: '#b8892a', luckBg: '#fbecc4', fogBg: '#e6dfd2',
  soldier: '#2E7D57', soldierHead: '#FFECC7', enemy: '#8a4a3a', barrel: '#a8743c', barrelTop: '#c99a5e',
  castle: '#b9a58a', castleDark: '#8f7a60', flag: '#CD755E', bullet: '#e0a23a', shade: 'rgba(247, 244, 237, 0.93)', gold: '#a8781e', line: '#cfc2ad',
}
const DARK = {
  ground: '#26211c', road: '#322b25', edge: '#4a4038', dash: '#40372f', ink: '#ede6da', soft: '#b5a99a',
  good: '#6cc495', goodBg: '#25402f', bad: '#e79a85', badBg: '#4a2c24', luck: '#e8c15f', luckBg: '#4a3d1c', fogBg: '#3a332c',
  soldier: '#5fb487', soldierHead: '#FFECC7', enemy: '#d0806b', barrel: '#b78449', barrelTop: '#d9a868',
  castle: '#6d604f', castleDark: '#51473b', flag: '#e79a85', bullet: '#f0c060', shade: 'rgba(30, 26, 22, 0.93)', gold: '#e0b35a', line: '#4a4038',
}
const isDark = () => document.documentElement.classList.contains('dark')
let LOOK = isDark() ? DARK : LIGHT

const TUNES = {
  up: [[660, 0.05, 0], [990, 0.07, 50]],
  down: [[262, 0.07, 0], [196, 0.09, 60]],
  hit: [[150, 0.06, 0]],
  smash: [[880, 0.04, 0], [1320, 0.06, 40]],
  luck: [[523, 0.05, 0], [659, 0.05, 60], [784, 0.07, 120]],
  go: GO,
  over: TIME_UP,
  clear: FANFARE,
}

const t = makeT(dicts)
const $ = (sel) => document.querySelector(sel)
const canvas = $('#board')
let ctx = canvas.getContext('2d')
const confetti = $('#confetti')
const levelBox = $('#level')
const countBox = $('#count')
const againBtn = $('#again')
const soundBtn = $('#sound')
const statusBox = $('#status')
const askBox = $('#ask')
const askContinue = $('#ask-continue')
const askRestart = $('#ask-restart')
const modeBtns = { normal: $('#mode-normal'), expert: $('#mode-expert') }
const clockBox = $('#clock')

const Sound = createSound(SOUND_KEY, TUNES)
const share = createShare({ wrap: canvas.parentElement, game: t('봄날 숫자 행진'), path: '/games/march/' })
// 명예의 전당: 보통 리그(all)·전문가 리그(expert). 1단계부터 이어 온 통과 단계, 같으면 걸린 시간 (/js/progress.js)
const hall = createHall('march')
const LEAGUE = { normal: 'all', expert: 'expert' }
const runs = { normal: createRun('bomnal-march-run-v1'), expert: createRun('bomnal-march-expert-run-v1') }
let mode = store.read(MODE_KEY, 'normal') === 'expert' ? 'expert' : 'normal'
const expert = () => mode === 'expert'
const modeTag = () => (expert() ? `${t('전문가')} ` : '')
// 방문 통계 이벤트 - 전문가 모드는 이름에 expert 를 넣는다 (march_start / march_expert_start …)
const logEvent = (name) => track(expert() ? `march_expert_${name}` : `march_${name}`)

const savedOf = (m) => {
  const v = store.read(SAVE_KEYS[m], null)?.level
  return Number.isInteger(v) && v >= 1 && v <= MAX_LEVEL ? v : 1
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
const savedLevel = savedOf(mode)
let trial = jumped && savedLevel > asked
let game = createGame(jumped ? asked : savedLevel, mode)

let started = false // '눌러서 출발'을 눌렀나
let endAt = 0
let againUntil = 0
let last = 0 // 지난 프레임 시각
let acc = 0
let target = W / 2 // 손가락·자판이 가리키는 부대 자리
let drag = null // { id, px, x }
const keys = new Set()
let fx = [] // 떠오르는 글자·배너 { kind, t0, dur, … }
let sparks = [] // 부서지는 조각
let luckSaid = false
let dirty = true

/* ---------- 자리 ---------- */

const screenY = (d) => SQUAD_Y - (d - game.d) // 길 위 거리 d 가 화면에서 놓이는 높이
const luckFrom = () => LUCK_SEC * levelSpec(game.level).speed
const hidden = (d) => expert() && d - game.d > EXPERT_SIGHT // 전문가 모드: 멀리 있는 문 숫자는 안 보인다

function toLogicalX(clientX) {
  const box = canvas.getBoundingClientRect()
  return ((clientX - box.left) / box.width) * W
}

/* ---------- 놀이 ---------- */

const asking = () => !askBox.hidden
const playing = () => started && !game.won && !game.over && !asking()

function proceed() {
  if (asking()) return true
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
  last = 0
  acc = 0
  Sound.play('go')
  logEvent('start')
  announce()
  say(t('출발! 손가락을 좌우로 끌어 문을 고르세요'))
  dirty = true
}

const signOf = (op) => (op === '-' ? '−' : op)
const label = (cell) => {
  if (cell.op === '?') return '?'
  if (cell.lo !== undefined) return `${signOf(cell.op)}${cell.lo}~${cell.hi}`
  return `${signOf(cell.op)}${cell.v}`
}
const goodOp = (op) => op === '+' || op === '×'

// 놀이에서 생긴 일(events)을 소리·글자로
function react(events, now) {
  for (const e of events) {
    if (e.kind === 'gate') {
      const up = e.after >= e.before
      Sound.play(up ? 'up' : 'down')
      fx.push({ kind: 'float', t0: now, dur: 900, x: game.x, y: SQUAD_Y - 40, text: `${signOf(e.op)}${e.v}`, color: up ? LOOK.good : LOOK.bad, big: true })
      say(t('{op} 문 · 병사 {n}', { op: `${signOf(e.op)}${e.v}`, n: Math.max(0, e.after) }))
    } else if (e.kind === 'guard' || e.kind === 'crowd') {
      Sound.play('hit')
      if (Sound.on) navigator.vibrate?.(20)
      if (e.loss > 0) fx.push({ kind: 'float', t0: now, dur: 800, x: game.x + 26, y: SQUAD_Y - 18, text: `−${e.loss}`, color: LOOK.bad })
    } else if (e.kind === 'break') {
      Sound.play('smash')
      const row = game.rows[e.row]
      burst(cellCenterX(row, e.cell), SQUAD_Y - 8, LOOK.barrel, now)
    } else if (e.kind === 'won') win(now)
    else if (e.kind === 'over') lose(now)
  }
}

const cellCenterX = (row, k) => ROAD_L + ((k + 0.5) / row.cells.length) * (ROAD_R - ROAD_L)

function burst(x, y, color, now) {
  if (calm()) return
  for (let k = 0; k < 10; k++) {
    const a = Math.random() * Math.PI * 2
    const v = 60 + Math.random() * 90
    sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, t0: now, dur: 500, color })
  }
}

function win(now) {
  const ranked = runs[mode].win(game.level)
  if (ranked) hall.offer(LEAGUE[mode], ranked, { repeat: true })
  const best = store.read(BEST_KEYS[mode], 0)
  if (!(best >= game.level)) store.write(BEST_KEYS[mode], game.level)
  endAt = now
  logEvent('clear')
  burst(W / 2, screenY(game.boss.d) + 20, LOOK.castle, now)
  fx.push({ kind: 'banner', t0: now + 150, dur: 1300, text: t('통과!') })
  setTimeout(() => {
    Sound.play('clear')
    celebrate(confetti, { duration: 1600 })
  }, 180)
  save()
  say(t('{n}단계 통과! 병사 {left}명 남았어요. 화면을 누르면 다음 단계', { n: game.level, left: game.n }))
}

const WHY = {
  gate: '병사가 다 사라졌어요',
  guard: '통을 못 부쉈어요',
  crowd: '적 무리에 밀렸어요',
  boss: '대장 성을 못 무너뜨렸어요',
}
function lose(now) {
  endAt = now
  runs[mode].stop()
  logEvent('over')
  Sound.play('over')
  if (Sound.on) navigator.vibrate?.([60, 40, 60])
  say(`${t(WHY[game.why] ?? WHY.gate)}. ${t('화면을 누르면 이 단계를 처음부터')}`)
}

// 이 단계부터 새로 나오는 것 - 바로 앞 단계와 견준다
function news(level) {
  if (level <= 1) return ''
  const now = levelSpec(level)
  const before = levelSpec(level - 1)
  const changes = []
  if (now.guard > 0 && !(before.guard > 0)) changes.push(t('문 앞에 통이 나와요'))
  if (now.three > 0 && !(before.three > 0)) changes.push(t('세 갈래 문이 나와요'))
  const lucky = (L) => generate(L).rows.some((r) => r.luck)
  if (lucky(level) && !lucky(level - 1)) changes.push(t('1분 30초가 지나면 운 구간이에요'))
  return changes.join(' · ')
}

function announce() {
  const sub = news(game.level)
  if (sub) fx.push({ kind: 'banner', t0: performance.now() + 150, dur: 2200, text: t('{n}단계', { n: game.level }), sub })
}

function nextLevel() {
  start(createGame(game.level + 1, mode))
  sayLevel()
}

function retry() {
  start(restart(game))
  say(t('{n}단계 처음부터. 화면을 누르면 출발', { n: game.level }))
}

const sayLevel = () => say(`${modeTag()}${t('{n}단계', { n: game.level })}. ${t('화면을 누르면 출발')}`)

function start(next) {
  game = next
  share.hide()
  queueMicrotask(() => runs[mode].open(game.level, !trial))
  started = false
  target = W / 2
  drag = null
  fx = []
  sparks = []
  luckSaid = false
  endAt = 0
  againUntil = 0
  againBtn.textContent = t('다시')
  save()
  showBar()
  showMode()
  dirty = true
  const level = game.level + 1
  ;(window.requestIdleCallback ?? setTimeout)(() => prepare(level))
}

// 통과하면 다음 단계를 저장한다 (달리는 중인 판은 저장하지 않는다)
function save() {
  const level = game.won ? Math.min(MAX_LEVEL, game.level + 1) : game.level
  if (trial) {
    if (level <= savedLevel) return
    trial = false
  }
  store.write(SAVE_KEYS[mode], { level })
}

function setMode(next) {
  if (next === mode) return
  runs[mode].stop()
  mode = next
  hall.show(LEAGUE[mode])
  store.write(MODE_KEY, mode)
  trial = false
  start(createGame(savedOf(mode), mode))
  askBox.hidden = true
  if (askResume()) return
  say(expert() ? t('전문가 모드. 더 빨리 걷고, 문 숫자는 가까이 와야 보여요') : t('보통 모드'))
}

function showMode() {
  for (const [m, btn] of Object.entries(modeBtns)) btn.setAttribute('aria-pressed', String(m === mode))
  clockBox.hidden = !expert()
  showClock()
}

let shownClock = ''
function showClock() {
  if (!expert()) return
  const text = t('⏱ {s}초', { s: game.t.toFixed(1) })
  if (text === shownClock) return
  shownClock = text
  clockBox.textContent = text
}

/* ---------- 다시 왔을 때: 지난번 단계부터 이어서 할지 묻기 ---------- */

function askResume() {
  if (game.level <= 1) return false
  const best = store.read(BEST_KEYS[mode], 0)
  $('#ask-title').textContent = t('{mode}지난번 {n}단계까지 했어요', { mode: modeTag(), n: game.level })
  $('#ask-best').textContent = best ? t('지금까지 최고 {n}단계 통과', { n: best }) : ''
  askContinue.textContent = t('{n}단계부터 이어서', { n: game.level })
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
  sayLevel()
  dirty = true
})
askRestart.addEventListener('click', () => {
  closeAsk()
  trial = false
  start(createGame(1, mode))
  say(t('1단계부터 다시 합니다'))
})

/* ---------- 손가락·자판 ---------- */

canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return
  e.preventDefault()
  canvas.focus({ preventScroll: true })
  if (asking()) return
  if (!started && !game.won && !game.over) begin() // 출발하는 손가락으로 바로 끌 수 있게
  else if (proceed()) return
  try {
    canvas.setPointerCapture(e.pointerId) // 손가락이 판 밖으로 나가도 계속 받는다
  } catch {}
  drag = { id: e.pointerId, px: toLogicalX(e.clientX), x: game.x }
})
canvas.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return
  target = drag.x + (toLogicalX(e.clientX) - drag.px) * DRAG
  // 끝까지 밀었으면 거기서부터 다시 잰다 (반대로 돌아올 때 바로 움직이게)
  const clamped = Math.max(ROAD_L, Math.min(ROAD_R, target))
  if (clamped !== target) {
    drag.x = clamped
    drag.px = toLogicalX(e.clientX)
    target = clamped
  }
})
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  canvas.addEventListener(type, (e) => {
    if (drag && e.pointerId === drag.id) drag = null
  })
}

againBtn.addEventListener('click', () => {
  if (asking()) return
  const now = performance.now()
  if (started && !game.won && !game.over && now > againUntil) {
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
bindSoundButton(soundBtn, Sound)

const KEY_DIR = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || asking()) return
  const onControl = e.target instanceof Element && e.target.closest('button, a, input')
  if (e.code === 'KeyM' && !e.repeat) return soundBtn.click()
  if (KEY_DIR[e.code] && !(e.target instanceof Element && e.target.closest('input, select, textarea'))) {
    e.preventDefault()
    keys.add(e.code)
    if (!started && !game.won && !game.over) begin()
    return
  }
  if ((e.code === 'Enter' || e.code === 'Space') && !onControl) {
    e.preventDefault()
    proceed()
  }
})
window.addEventListener('keyup', (e) => keys.delete(e.code))
window.addEventListener('blur', () => keys.clear())

let shownBar = ''
function showBar() {
  const level = t('{n}단계', { n: game.level })
  const count = t('병사 {n}', { n: Math.max(0, game.n) })
  if (level + count === shownBar) return
  shownBar = level + count
  levelBox.textContent = level
  countBox.textContent = count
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
  dirty = true
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath()
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r)
  else ctx.rect(x, y, w, h)
}
const ease = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : p * p * (3 - 2 * p))
const clamp01 = (p) => Math.max(0, Math.min(1, p))

function text(str, x, y, size, color, weight = 800, align = 'center') {
  ctx.font = `${weight} ${size}px ${FONT}`
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  ctx.fillText(str, x, y)
}
// 글자 폭이 w 를 넘으면 줄여서 쓴다
function fitText(str, x, y, size, w, color, weight = 800) {
  ctx.font = `${weight} ${size}px ${FONT}`
  const m = ctx.measureText(str).width
  text(str, x, y, m > w ? Math.max(10, Math.floor((size * w) / m)) : size, color, weight)
}

function drawRoad() {
  ctx.fillStyle = LOOK.ground
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = LOOK.road
  ctx.fillRect(ROAD_L, 0, ROAD_R - ROAD_L, H)
  ctx.fillStyle = LOOK.edge
  ctx.fillRect(ROAD_L - 4, 0, 4, H)
  ctx.fillRect(ROAD_R, 0, 4, H)
  // 길가 줄무늬 (걷는 느낌)
  ctx.fillStyle = LOOK.dash
  const off = game.d % 60
  for (let y = -60 + off; y < H; y += 60) {
    ctx.fillRect(10, y, 12, 26)
    ctx.fillRect(W - 22, y, 12, 26)
  }
  // 운 구간 시작 표시
  const lf = luckFrom()
  if (lf < game.length) {
    const y = screenY(lf)
    if (y > -20 && y < H) {
      ctx.fillStyle = LOOK.luckBg
      ctx.fillRect(ROAD_L, y - 12, ROAD_R - ROAD_L, 24)
      text(t('여기부터 운 구간'), W / 2, y, 13, LOOK.luck)
    }
  }
}

function drawGate(row) {
  const y = screenY(row.d) - 20 // 문 아래 끝이 부대 한가운데에 닿을 때 지난다
  if (y < -60 || y > H + 40) return
  const n = row.cells.length
  const cw = (ROAD_R - ROAD_L) / n
  const fog = hidden(row.d)
  row.cells.forEach((cell, k) => {
    const x = ROAD_L + k * cw
    const took = row.done && row.took === k
    const luckCell = cell.op === '?' || cell.lo !== undefined
    const good = cell.op !== '?' && goodOp(cell.op)
    const bg = fog ? LOOK.fogBg : luckCell ? LOOK.luckBg : good ? LOOK.goodBg : LOOK.badBg
    const fg = fog ? LOOK.soft : luckCell ? LOOK.luck : good ? LOOK.good : LOOK.bad
    ctx.globalAlpha = row.done && !took ? 0.35 : 1
    roundRect(x + 3, y - 22, cw - 6, 44, 10)
    ctx.fillStyle = bg
    ctx.fill()
    ctx.lineWidth = took ? 3 : 1.5
    ctx.strokeStyle = fg
    ctx.stroke()
    const str = fog ? '···' : row.done && took && row.got && luckCell ? `${signOf(row.got.op)}${row.got.v}` : label(cell)
    fitText(str, x + cw / 2, y + 1, n === 3 ? 22 : 26, cw - 16, fg)
    ctx.globalAlpha = 1
    // 통: 문 바로 앞, 그 칸 길 위
    if (cell.guard && !cell.passed) {
      const left = cell.guard - killed(game, row, cell)
      const by = screenY(row.d - GUARD_AHEAD) - 4
      if (by < H + 30) drawBarrel(x + cw / 2, by, fog ? '?' : String(Math.max(0, left)))
    }
  })
  // 기둥
  ctx.fillStyle = LOOK.edge
  for (let k = 1; k < n; k++) ctx.fillRect(ROAD_L + k * cw - 2, y - 26, 4, 52)
}

function drawBarrel(x, y, str) {
  roundRect(x - 22, y - 16, 44, 32, 8)
  ctx.fillStyle = LOOK.barrel
  ctx.fill()
  ctx.fillStyle = LOOK.barrelTop
  ctx.fillRect(x - 22, y - 7, 44, 3)
  ctx.fillRect(x - 22, y + 5, 44, 3)
  text(str, x, y + 1, 15, '#fff8ea')
}

// 사람 모양 하나 (머리 + 몸)
function person(x, y, body, head, s = 1) {
  ctx.fillStyle = body
  roundRect(x - 4 * s, y - 2 * s, 8 * s, 10 * s, 3 * s)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(x, y - 6 * s, 4 * s, 0, Math.PI * 2)
  ctx.fillStyle = head
  ctx.fill()
}

function drawCrowd(row) {
  const y = screenY(row.d)
  if (y < -60 || y > H + 40) return
  const known = row.e !== undefined
  const left = known ? Math.max(0, row.e - killed(game, row)) : null
  const shown = row.done ? row.left ?? 0 : known ? left : Math.round((row.lo + row.hi) / 2)
  const many = Math.min(24, Math.max(0, shown))
  const fog = hidden(row.d)
  for (let k = 0; k < many; k++) {
    const col = k % 8
    const line = Math.floor(k / 8)
    const x = ROAD_L + 22 + col * ((ROAD_R - ROAD_L - 44) / 7) + (line % 2) * 8
    person(x, y - line * 14, LOOK.enemy, LOOK.enemy, 1)
  }
  if (row.done) return
  const str = fog ? '?' : known ? String(left) : `${row.lo}~${row.hi}`
  roundRect(W / 2 - 34, y - 52, 68, 24, 12)
  ctx.fillStyle = row.lo !== undefined ? LOOK.luckBg : LOOK.badBg
  ctx.fill()
  text(str, W / 2, y - 40, 15, row.lo !== undefined ? LOOK.luck : LOOK.bad)
}

function drawBoss() {
  const b = game.boss
  const y = screenY(b.d)
  if (y < -120 || y > H + 60) return
  const x0 = W / 2 - 100
  ctx.fillStyle = LOOK.castle
  ctx.fillRect(x0, y - 70, 200, 70)
  ctx.fillStyle = LOOK.castleDark
  for (let k = 0; k < 6; k++) ctx.fillRect(x0 + k * 38, y - 84, 20, 16)
  roundRect(W / 2 - 18, y - 34, 36, 34, 14)
  ctx.fill()
  // 깃발
  ctx.fillStyle = LOOK.castleDark
  ctx.fillRect(W / 2 - 1, y - 118, 3, 36)
  ctx.fillStyle = LOOK.flag
  ctx.beginPath()
  ctx.moveTo(W / 2 + 2, y - 118)
  ctx.lineTo(W / 2 + 26, y - 110)
  ctx.lineTo(W / 2 + 2, y - 102)
  ctx.fill()
  if (b.done) return
  roundRect(W / 2 - 46, y - 62, 92, 24, 12)
  ctx.fillStyle = LOOK.shade
  ctx.fill()
  text(bossText(), W / 2, y - 50, 15, b.lo !== undefined && b.real === undefined ? LOOK.luck : LOOK.bad)
}

// 대장 성 남은 체력 (운 구간이면 맞기 전까지 폭으로)
function bossText() {
  const b = game.boss
  if (b.lo !== undefined && b.real === undefined) return `${b.lo}~${b.hi}`
  return String(Math.max(0, bossHp(b) - killed(game, b)))
}

function squadSpots(n) {
  const many = Math.min(n, 36)
  const out = []
  for (let k = 0; k < many; k++) {
    const ring = k === 0 ? 0 : Math.floor((Math.sqrt(12 * k - 3) + 3) / 6) // 육각 고리
    const first = ring === 0 ? 0 : 3 * ring * (ring - 1) + 1
    const i = k - first
    const a = ring === 0 ? 0 : (i / (6 * ring)) * Math.PI * 2
    out.push([Math.cos(a) * ring * 11, Math.sin(a) * ring * 9])
  }
  return out
}

function drawSquad(now) {
  if (game.n <= 0) return
  const spots = squadSpots(game.n)
  for (const [dx, dy] of spots) person(game.x + dx, SQUAD_Y + dy, LOOK.soldier, LOOK.soldierHead, 1)
  // 총알 (그림만): 쏘는 중이면 앞으로 줄줄이
  const aim = aimY()
  if (aim !== null && !game.won && !game.over && started) {
    ctx.fillStyle = LOOK.bullet
    const shooters = spots.slice(0, Math.min(6, spots.length))
    shooters.forEach(([dx, dy], k) => {
      const len = SQUAD_Y + dy - 14 - aim
      if (len <= 0) return
      for (let p = ((now / 4 + k * 37) % 40); p < len; p += 40) ctx.fillRect(game.x + dx - 1, SQUAD_Y + dy - 14 - p, 2, 8)
    })
  }
  // 병사 수
  const top = SQUAD_Y - Math.sqrt(Math.min(game.n, 36)) * 6 - 30
  const str = String(game.n)
  ctx.font = `800 17px ${FONT}`
  const w = Math.max(40, ctx.measureText(str).width + 22)
  roundRect(game.x - w / 2, top - 13, w, 26, 13)
  ctx.fillStyle = LOOK.soldier
  ctx.fill()
  text(str, game.x, top, 17, '#ffffff')
}

// 지금 쏘고 있는 곳의 화면 높이 (안 쏘면 null)
function aimY() {
  const o = current(game)
  if (o.kind === 'gate') {
    if (o.stage !== 0) return null
    const cell = o.cells[cellAt(o, game.x)]
    const from = o.d - GUARD_AHEAD
    if (!cell.guard || cell.passed || game.d < from - RANGE) return null
    return screenY(from) - 20
  }
  const range = o.kind === 'boss' ? BOSS_RANGE : RANGE
  if (game.d < o.d - range) return null
  return screenY(o.d) - (o.kind === 'boss' ? 30 : 6)
}

function drawHud() {
  // 위: 걸어온 길 막대 + 대장 성 체력
  const p = clamp01(game.d / game.length)
  roundRect(12, 10, W - 24, 6, 3)
  ctx.fillStyle = LOOK.line
  ctx.fill()
  roundRect(12, 10, Math.max(6, (W - 24) * p), 6, 3)
  ctx.fillStyle = LOOK.good
  ctx.fill()
  const lf = luckFrom()
  if (lf < game.length) {
    ctx.fillStyle = LOOK.luck
    ctx.fillRect(12 + (W - 24) * (lf / game.length), 6, 2, 14)
  }
  const b = game.boss
  const str = t('대장 성 체력 {hp}', { hp: bossText() })
  ctx.font = `700 13px ${FONT}`
  const w = ctx.measureText(str).width + 20
  roundRect(W - 12 - w, 24, w, 24, 12)
  ctx.fillStyle = LOOK.shade
  ctx.fill()
  text(str, W - 12 - w / 2, 36, 13, b.lo !== undefined && b.real === undefined ? LOOK.luck : LOOK.bad, 700)
  if (game.d >= lf && !game.won && !game.over) {
    roundRect(12, 24, 78, 24, 12)
    ctx.fillStyle = LOOK.luckBg
    ctx.fill()
    text(t('운 구간'), 51, 36, 13, LOOK.luck, 700)
  }
}

function drawFx(now, kind) {
  for (const f of fx) {
    if (f.kind !== kind || now < f.t0) continue
    const p = (now - f.t0) / f.dur
    if (kind === 'float') {
      ctx.globalAlpha = 1 - clamp01((p - 0.5) / 0.5)
      text(f.text, f.x, f.y - ease(p) * 34, f.big ? 24 : 17, f.color)
      ctx.globalAlpha = 1
    } else {
      ctx.globalAlpha = p < 0.85 ? 1 : 1 - (p - 0.85) / 0.15
      const boxH = f.sub ? 92 : 64
      const cy = H * 0.36
      roundRect(24, cy - boxH / 2, W - 48, boxH, 16)
      ctx.fillStyle = LOOK.shade
      ctx.fill()
      text(f.text, W / 2, f.sub ? cy - 16 : cy, 28, LOOK.gold)
      if (f.sub) fitText(f.sub, W / 2, cy + 20, 14, W - 70, LOOK.soft, 600)
      ctx.globalAlpha = 1
    }
  }
  if (kind === 'banner') return
  for (const s of sparks) {
    const q = (now - s.t0) / 1000
    if (q < 0) continue
    ctx.globalAlpha = 1 - clamp01((now - s.t0) / s.dur)
    ctx.fillStyle = s.color
    ctx.fillRect(s.x + s.vx * q, s.y + s.vy * q + 200 * q * q, 5, 5)
    ctx.globalAlpha = 1
  }
}

function cover(alpha, title, lines, action, actionColor) {
  ctx.globalAlpha = alpha
  roundRect(4, 4, W - 8, H - 8, 12)
  ctx.fillStyle = LOOK.shade
  ctx.fill()
  const top = H / 2 - 40 - lines.length * 12
  text(title, W / 2, top, 30, LOOK.ink)
  lines.forEach((line, k) => fitText(line, W / 2, top + 42 + k * 26, 15, W - 60, LOOK.soft, 600))
  if (action) {
    const y = top + 60 + lines.length * 26
    ctx.font = `800 17px ${FONT}`
    const w = ctx.measureText(action).width + 44
    roundRect(W / 2 - w / 2, y, w, 44, 22)
    ctx.fillStyle = actionColor
    ctx.fill()
    text(action, W / 2, y + 22, 17, '#ffffff')
  }
  ctx.globalAlpha = 1
}

const secOf = () => Math.round(game.length / speedOf(game.level, mode))

function drawStart() {
  const sub = news(game.level)
  const b = game.boss
  const lines = [
    t('대장 성 체력 {hp}', { hp: b.lo !== undefined ? `${b.lo}~${b.hi}` : b.hp }) + ' · ' + t('약 {s}초', { s: secOf() }),
    game.level === 1 ? t('좌우로 끌어서 문을 고르세요') : '',
    sub ? t('이 단계부터: {rules}', { rules: sub }) : '',
  ].filter(Boolean)
  cover(1, `${modeTag()}${t('{n}단계', { n: game.level })}`, lines, t('눌러서 출발'), LOOK.good)
}

function endNote() {
  const parts = [t('병사 {n}명 남기고', { n: game.n })]
  if (expert()) parts.unshift(t('{s}초', { s: game.t.toFixed(1) }))
  return parts.join(' · ')
}

function drawEnd(now) {
  const since = now - endAt
  const fade = clamp01((since - (game.won ? END_MS : 300)) / 250)
  if (fade <= 0) return
  const ready = since > END_MS
  if (game.over) return cover(fade, t(WHY[game.why] ?? WHY.gate), [t('같은 길을 처음부터 다시 갑니다')], ready && t('눌러서 다시'), LOOK.soft)
  cover(fade, t('{n}단계 통과', { n: game.level }), [endNote()], ready && t('눌러서 다음 단계 →'), LOOK.gold)
}

// 공유 카드에 넣을 그림: 이 단계 길의 첫 화면 (늘 밝은 색)
function shot() {
  const cv = document.createElement('canvas')
  cv.width = W * 2
  cv.height = H * 2
  const keep = [ctx, LOOK, game, fx, sparks]
  try {
    ctx = cv.getContext('2d')
    ctx.setTransform(2, 0, 0, 2, 0, 0)
    LOOK = LIGHT
    game = createGame(keep[2].level, mode)
    game.d = Math.max(0, game.rows[0].d - 260)
    fx = []
    sparks = []
    drawField(performance.now())
  } finally {
    ;[ctx, LOOK, game, fx, sparks] = keep
  }
  return cv
}

function drawField(now) {
  drawRoad()
  // 먼 것부터 (위쪽부터) 그린다
  drawBoss()
  for (let k = game.rows.length - 1; k >= 0; k--) {
    const row = game.rows[k]
    if (row.d - game.d > H + 60) continue
    if (row.d < game.d - 80) break
    if (row.kind === 'gate') drawGate(row)
    else drawCrowd(row)
  }
  drawSquad(now)
  drawHud()
}

function draw(now) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, W, H)
  drawField(now)
  drawFx(now, 'float')
  if (!started) drawStart()
  else if (game.won || game.over) drawEnd(now)
  else if (game.level === 1 && game.d < game.rows[0].d - 200) {
    ctx.font = `700 13px ${FONT}`
    const s = t('좌우로 끌어서 문을 고르세요')
    const w = ctx.measureText(s).width + 28
    roundRect(W / 2 - w / 2, H - 40, w, 26, 13)
    ctx.fillStyle = LOOK.shade
    ctx.fill()
    text(s, W / 2, H - 27, 13, LOOK.soft, 700)
  }
  drawFx(now, 'banner')
}

/* ---------- 돌리기 ---------- */

function tick(now) {
  if (!last) last = now
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  if (!playing() || document.hidden) return
  const dir = (keys.has('ArrowLeft') || keys.has('KeyA') ? -1 : 0) + (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0)
  if (dir) {
    target = Math.max(ROAD_L, Math.min(ROAD_R, game.x + dir * LAT_SPEED * 0.12))
    drag = null
  }
  acc += dt
  while (acc >= STEP && !game.won && !game.over) {
    acc -= STEP
    react(step(game, STEP, target), now)
  }
  if (!luckSaid && game.d >= luckFrom() && !game.won && !game.over) {
    luckSaid = true
    Sound.play('luck')
    fx.push({ kind: 'banner', t0: now, dur: 1500, text: t('운 구간!'), sub: t('숫자가 폭으로만 보여요. 운도 실력') })
  }
  showBar()
  showClock()
}

function frame(now) {
  tick(now)
  if (game.won && !share.shown && now - endAt > END_MS) {
    share.show({ mode, headline: t('{n}단계 통과', { n: game.level }), detail: endNote(), shot })
  }
  if (fx.length) fx = fx.filter((f) => now - f.t0 < f.dur)
  if (sparks.length) sparks = sparks.filter((s) => now - s.t0 < s.dur)
  const ending = (game.won || game.over) && now - endAt < END_MS + 300
  if (dirty || playing() || fx.length || sparks.length || ending) {
    draw(now)
    dirty = false
  }
  requestAnimationFrame(frame)
}

document.addEventListener('visibilitychange', () => {
  last = 0
})
new MutationObserver(() => {
  LOOK = isDark() ? DARK : LIGHT
  dirty = true
}).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
window.addEventListener('resize', resize)
resize()
start(game)
if (jumped || !askResume()) sayLevel()
requestAnimationFrame(frame)
hall.show(LEAGUE[mode])
