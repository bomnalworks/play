// 봄날 너구리 - 화면·소리·입력 (게임 규칙은 logic.js, 그림은 skin.js)
//
// 최고 점수(모드별)와 모드·소리 설정은 이 브라우저(localStorage)에만 남는다.
// (명예의 전당에 이니셜을 남길 때만 이니셜·점수·날짜를 순위표 서버에 보낸다 - /js/scores.js. 보통 모드만)
// 전문가 모드는 게임 시간을 빠르게 돌린다 - 배속은 logic.js expertSpeed (단계마다 2%)
import { track, store } from '../../js/browser.js'
import { mountAd } from '../../js/ad.js'
import { createHall } from '../../js/scores.js'
import { createSound, bindSoundButton } from '../../js/sound.js'
import { createShare } from '../../js/share.js'
import { createShell } from '../../js/shell.js'
import { makeT } from '../../js/lang.js'
import * as dicts from './strings.js'
import { SKIN, loadSkinImages, paint, drawBackdrop } from './skin.js'
import { W, H, HUD, WALL, SCORE, createGame, startGame, togglePause, step, expertSpeed } from './logic.js'
import { nextSwipe, swipeKeys, TAP_MS } from './touch.js'

// 최고 점수는 모드별로 따로 (보통은 예전 키 그대로)
const BEST_KEYS = { normal: 'bomnal-neoguri-best-v1', expert: 'bomnal-neoguri-expert-best-v1' }
const MODE_KEY = 'bomnal-neoguri-mode-v1'
const SOUND_KEY = 'bomnal-neoguri-sound-v1'
const FACE = "'Pretendard Variable', Pretendard, -apple-system, 'Malgun Gothic', sans-serif"
const FONT = `600 12px ${FACE}`
const BIG = `700 20px ${FACE}`
const t = makeT(dicts)

/* ---------- 소리 ---------- */

const TUNES = {
  pick: [[1040, 0.06, 0]],
  jump: [[620, 0.09, 0]],
  fall: [[520, 0.08, 0], [380, 0.1, 70]],
  potBonus: [[700, 0.07, 0], [900, 0.07, 70], [1200, 0.14, 140]],
  potSnake: [[300, 0.1, 0], [240, 0.16, 90]],
  hit: [[380, 0.14, 0], [250, 0.2, 130]],
  starve: [[420, 0.14, 0], [330, 0.14, 130], [240, 0.26, 260]],
  crash: [[300, 0.06, 0], [200, 0.22, 60]],
  clear: [[700, 0.1, 0], [900, 0.1, 110], [1100, 0.1, 220], [1400, 0.22, 330]],
  over: [[500, 0.16, 0], [380, 0.16, 150], [280, 0.3, 300]],
}

const Sound = createSound(SOUND_KEY, TUNES)

// logic.js 가 알리는 일 → 무슨 소리를 내고, 읽어 줄지, 통계를 보낼지.
// 이벤트를 늘릴 때 고칠 곳은 여기 하나다.
const EVENTS = {
  start: { say: true, track: 'start' },
  pick: { tune: 'pick' },
  jump: { tune: 'jump' },
  fall: { tune: 'fall' },
  potBonus: { tune: 'potBonus' },
  potSnake: { tune: 'potSnake' },
  enemy: { tune: 'hit', say: true },
  spike: { tune: 'hit', say: true },
  hunger: { tune: 'starve', say: true },
  drop: { tune: 'crash', say: true },
  clear: { tune: 'clear', say: true },
  over: { tune: 'over', say: true, track: 'over', record: true, hall: true, share: true },
}

/* ---------- 입력 ---------- */

const keys = new Set()
const pad = { left: false, right: false, up: false, down: false }
const swipe = { left: false, right: false, up: false, down: false } // 게임 화면을 밀어서 누르고 있는 방향
let jumpEdge = false // 한 번 누름 = 한 번 점프

const KEYS = {
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  up: ['ArrowUp', 'KeyW'],
  down: ['ArrowDown', 'KeyS'],
}
const held = (name) => pad[name] || swipe[name] || KEYS[name].some((code) => keys.has(code))

/* ---------- 상태 ---------- */

let mode = store.read(MODE_KEY, 'normal') === 'expert' ? 'expert' : 'normal'
let best = store.read(BEST_KEYS[mode], 0) || 0
const hall = createHall('neoguri')
const shell = createShell({ gameId: 'neoguri' })

const game = createGame()

// 타격감·파티클 연출 (규칙에는 영향 없음)
const fxParts = []
const fxPopups = []
let shakeMs = 0

function spawnFx(x, y, color, count = 8, spMin = 30, spMax = 100) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2
    const sp = spMin + Math.random() * (spMax - spMin)
    fxParts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20, r: 1.6 + Math.random() * 2, color, life: 1, fade: 2.2 + Math.random() * 0.8 })
  }
}

function addPopup(text, x, y, color = '#f6c667') {
  fxPopups.push({ text, x, y, color, t0: performance.now(), dur: 820 })
}

// 지금 배속 (보통은 1, 여유모드는 0.7배)
const speed = () => (mode === 'expert' ? expertSpeed(game.stage) : 1) * (shell.isEasy() ? 0.7 : 1)
// 방문 통계 이름 - 보통은 예전 이름 그대로(game_start/game_over), 전문가는 neoguri_expert_start/over
const eventName = (name) => (mode === 'expert' ? `neoguri_expert_${name}` : `game_${name}`)

function drainEvents() {
  let newRecord = false // 이번에 최고 기록을 넘었나 (같은 점수는 아니다 - 갱신 전에 잰다)
  const px = game.player.x + SKIN.player.w / 2
  const py = game.player.y + SKIN.player.h / 2
  for (const name of game.events) {
    const event = EVENTS[name]
    if (!event) continue
    if (name === 'pick') {
      spawnFx(px, py - 4, '#f6c667', 8, 35, 110)
      addPopup(`+${game.lastPick ?? 0}`, px, py - 14, '#f6c667')
    } else if (name === 'potBonus') {
      spawnFx(px, py - 4, '#de5b33', 14, 45, 140)
      addPopup(`+${SCORE.pot}`, px, py - 16, '#f0805c')
    } else if (name === 'jump') {
      spawnFx(px, game.player.y + SKIN.player.h, '#efe3d3', 5, 18, 55)
    } else if (name === 'hit' || name === 'over') {
      shakeMs = 300
      spawnFx(px, py, '#de5b33', 14, 40, 140)
    } else if (name === 'clear') {
      spawnFx(px, py, '#f6c667', 20, 50, 170)
    }
    if (event.tune) Sound.play(event.tune)
    if (event.record && game.score > best) {
      newRecord = true
      best = game.score
      store.write(BEST_KEYS[mode], best)
    }
    if (event.share) offerShare(newRecord)
    if (event.track) track(eventName(event.track))
    if (event.say) say()
  }
  game.events.length = 0
}

// 놀이가 끝났다: 명예의 전당(보통 모드만) 이니셜 창이 닫힌 뒤 '기록 공유' 단추를 띄운다.
// 카드에 넣을 화면은 지금 캔버스(끝 화면 덮개를 칠하기 전 마지막 장면)를 떠 둔다
function offerShare(newRecord) {
  const shot = document.createElement('canvas')
  shot.width = canvas.width
  shot.height = canvas.height
  shot.getContext('2d').drawImage(canvas, 0, 0)
  const record = {
    mode,
    headline: t('{n}점', { n: num(game.score) }),
    detail: [t('{n}단계까지', { n: game.stage }), mode === 'expert' && t('속도 ×{x}', { x: speed().toFixed(2) }), newRecord && t('내 최고 기록')].filter(Boolean).join(' · '),
    shot,
  }
  const run = runId
  const offered = mode === 'normal' ? hall.offer('all', game.score) : Promise.resolve() // 1~5등에 들면 이니셜을 받는다
  offered.then(() => {
    if (run === runId && game.phase === 'over') share.show(record)
  })
}

/* ---------- 그리기 ---------- */

const canvas = document.getElementById('board')
const ctx = canvas.getContext('2d')
const share = createShare({ wrap: canvas.parentElement, game: t('봄날 너구리'), path: '/games/neoguri/' })
let runId = 0 // 판마다 하나씩 - 지난 판의 이니셜 창이 늦게 닫혀도 새 판에 공유 단추가 뜨지 않게

let dpr = 0
function resize() {
  const next = Math.min(window.devicePixelRatio || 1, 2)
  if (next === dpr) return // 크기가 그대로면 백버퍼를 다시 잡지 않는다 (잡으면 화면이 지워진다)
  dpr = next
  canvas.width = Math.round(W * dpr)
  canvas.height = Math.round(H * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  // 해상도가 바뀌었으니 그려 둔 사본을 모두 버린다
  backdrop.stage = null
  fruitSprites.clear()
  lastStill = ''
}

// 판 그림(하늘·벽·바닥·사다리·압정)은 한 단계 동안 안 바뀐다.
// 한 번 그려 두고 프레임마다 복사만 한다. 그림 자체는 skin.js 몫이다.
const backdrop = { stage: null, canvas: null }
function backdropFor(stageData) {
  if (backdrop.stage === stageData) return backdrop.canvas
  const bg = backdrop.canvas ?? document.createElement('canvas')
  bg.width = canvas.width
  bg.height = canvas.height
  const g = bg.getContext('2d')
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  drawBackdrop(g, stageData)
  backdrop.stage = stageData
  backdrop.canvas = bg
  return bg
}

// 과일은 흔들리지 않는 그림이라 종류마다 한 번만 그려 두고 복사한다
// (판에 30~40개가 있어서 프레임마다 그리면 제일 비싼 일이 된다).
const fruitSprites = new Map()
function fruitSprite(kind) {
  let sprite = fruitSprites.get(kind)
  if (!sprite) {
    sprite = document.createElement('canvas')
    sprite.width = Math.round(SKIN.fruit.w * dpr)
    sprite.height = Math.round(SKIN.fruit.h * dpr)
    const g = sprite.getContext('2d')
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    paint(g, SKIN.fruit, 0, 0, 0, { kind })
    fruitSprites.set(kind, sprite)
  }
  return sprite
}

function draw() {
  if (!game.stageData) {
    ctx.fillStyle = '#16120f'
    ctx.fillRect(0, 0, W, H)
    drawHud()
    drawOverlay(OVERLAYS.ready())
    return
  }
  ctx.save()
  if (shakeMs > 0) {
    const mag = (shakeMs / 300) * 5
    ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2)
  }
  ctx.drawImage(backdropFor(game.stageData), 0, 0, W, H)
  drawHud()

  // 과일 · 항아리 (은은하게 통통 떠 있는 느낌)
  for (const fruit of game.stageData.fruits) {
    if (fruit.taken) continue
    const bob = Math.sin(game.t * 4.2 + fruit.box.x * 0.13) * 1.4
    ctx.drawImage(fruitSprite(fruit.kind), fruit.box.x, fruit.box.y + bob, SKIN.fruit.w, SKIN.fruit.h)
  }
  for (const pot of game.stageData.pots) {
    if (pot.taken) continue
    paint(ctx, SKIN.pot, pot.box.x, pot.box.y, game.t)
  }

  // 뱀 · 전갈
  for (const e of game.stageData.enemies) {
    paint(ctx, e.kind === 'snake' ? SKIN.snake : SKIN.scorpion, e.x, e.y, game.t * 3, { flip: e.dir < 0 })
  }

  // 너구리 (부딪힌 뒤 잠깐은 깜빡인다)
  const p = game.player
  const blink = game.invulnLeft > 0 && Math.floor(game.invulnLeft * 10) % 2 === 0
  if (!blink && game.phase !== 'hit') {
    paint(ctx, SKIN.player, p.x, p.y, p.step, { flip: p.facing < 0, climbing: p.state === 'climb' })
  }

  // 반짝임 파티클 & 점수 팝업
  for (const pt of fxParts) {
    ctx.save()
    ctx.globalAlpha = Math.max(0, pt.life)
    ctx.fillStyle = pt.color
    ctx.beginPath()
    ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  const now = performance.now()
  for (const pop of fxPopups) {
    const k = (now - pop.t0) / pop.dur
    if (k < 0 || k >= 1) continue
    ctx.save()
    ctx.globalAlpha = 1 - k
    ctx.font = `800 13px ${FACE}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = pop.color
    ctx.fillText(pop.text, pop.x, pop.y - k * 20)
    ctx.restore()
  }
  ctx.restore()

  const overlay = OVERLAYS[game.phase]
  if (overlay) drawOverlay(overlay())
}

const OVERLAYS = {
  ready: () => [t('봄날 너구리'), t('시작을 누르세요')],
  paused: () => [t('잠깐 멈춤'), t('계속하려면 다시 누르세요')],
  hit: () => [t('앗!'), t('남은 목숨 {n}', { n: game.lives })],
  cleared: () => [
    t('{n}단계 통과!', { n: game.stage }),
    mode === 'expert' ? t('+{n}점 · 다음 단계 속도 ×{x}', { n: SCORE.stage, x: expertSpeed(game.stage + 1).toFixed(2) }) : t('+{n}점', { n: SCORE.stage }),
  ],
  over: () => [t('놀이 끝'), t('점수 {score} · 최고 {best}', { score: num(game.score), best: num(best) })],
}

// 포매터를 한 번만 만든다 (toLocaleString 은 부를 때마다 새로 만든다)
const commas = new Intl.NumberFormat('ko-KR')
const num = (value) => commas.format(value)

function drawHud() {
  ctx.fillStyle = '#17130f'
  ctx.fillRect(0, 0, W, HUD)
  ctx.font = FONT
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.fillStyle = '#efe3d3'
  ctx.fillText(t('점수 {n}', { n: num(game.score) }), 12, 12)
  ctx.fillStyle = '#b3aa9e'
  ctx.fillText(t('{n}단계', { n: game.stage }), 12, 26)
  ctx.textAlign = 'right'
  ctx.fillText(t('최고 {n}', { n: num(best) }), W - 12, 12)
  ctx.fillStyle = '#e0906f'
  ctx.fillText('♥'.repeat(Math.max(0, game.lives)), W - 12, 26)

  // 배고픔 - 다 줄기 전에 한 판을 끝내야 한다
  const left = Math.max(0, Math.min(1, game.hunger))
  ctx.fillStyle = '#2a211a'
  ctx.fillRect(WALL, HUD - 7, W - WALL * 2, 5)
  ctx.fillStyle = left > 0.3 ? '#7fae54' : '#c5493a'
  ctx.fillRect(WALL, HUD - 7, (W - WALL * 2) * left, 5)
}

function drawOverlay(lines) {
  ctx.fillStyle = 'rgba(12, 9, 7, 0.72)'
  ctx.fillRect(0, HUD, W, H - HUD)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#efe3d3'
  ctx.font = BIG
  ctx.fillText(lines[0], W / 2, H / 2 - 12)
  ctx.font = FONT
  ctx.fillStyle = '#d6c9b6'
  ctx.fillText(lines[1] ?? '', W / 2, H / 2 + 16)
}

/* ---------- 화면 밖 안내 (읽어 주는 기기용) ---------- */

const statusBox = document.getElementById('status')
const startBtn = document.getElementById('start')
const pauseBtn = document.getElementById('pause')
const soundBtn = document.getElementById('sound')
const modeBtns = { normal: document.getElementById('mode-normal'), expert: document.getElementById('mode-expert') }
const clockBox = document.getElementById('clock')

// 전문가 모드면 판 위에 지금 빠르기를 적는다 (단계가 오르면 바뀐다)
let shownSpeed = ''
function showMode() {
  for (const [m, btn] of Object.entries(modeBtns)) btn.setAttribute('aria-pressed', String(m === mode))
  clockBox.hidden = mode !== 'expert'
  showSpeed()
}
// 지금 배속 글자 - 매 프레임 불리니 글자가 그대로면 DOM 을 건드리지 않는다
function showSpeed() {
  const text = mode === 'expert' ? t('속도 ×{x}', { x: speed().toFixed(2) }) : ''
  if (text === shownSpeed) return
  shownSpeed = text
  clockBox.textContent = text
}

// 모드를 바꾸면 하던 판은 접고 시작 화면으로
function setMode(next) {
  if (next === mode) return
  mode = next
  store.write(MODE_KEY, mode)
  best = store.read(BEST_KEYS[mode], 0) || 0
  runId += 1
  share.hide()
  Object.assign(game, createGame())
  lastStill = ''
  showMode()
  say()
  statusBox.textContent = mode === 'expert' ? t('전문가 모드. 단계마다 2%씩 빨라집니다. 시작을 누르세요.') : t('보통 모드. 시작을 누르세요.')
}
modeBtns.normal.addEventListener('click', () => setMode('normal'))
modeBtns.expert.addEventListener('click', () => setMode('expert'))

const SPOKEN = {
  over: () => t('놀이 끝. 점수 {score}점, 최고 {best}점.', { score: game.score, best }),
  paused: () => t('잠깐 멈춤.'),
  ready: () => t('시작을 기다리고 있습니다.'),
}

function say() {
  const line = SPOKEN[game.phase]
  statusBox.textContent = line
    ? line()
    : t('{n}단계, 점수 {score}점, 남은 목숨 {lives}.', { n: game.stage, score: game.score, lives: game.lives })
  startBtn.textContent = game.phase === 'ready' || game.phase === 'over' ? t('시작') : t('처음부터')
  pauseBtn.disabled = !(game.phase === 'playing' || game.phase === 'paused')
  pauseBtn.textContent = game.phase === 'paused' ? t('계속하기') : t('잠깐 멈춤')
}

/* ---------- 버튼 ---------- */

function begin() {
  runId += 1
  share.hide()
  startGame(game)
  drainEvents()
  canvas.focus()
}

// 뛰기 입력(스페이스·뛰기 버튼·화면 톡)은 모두 여기로 - 시작·끝 화면에서는 새 판을 연다
function pressJump() {
  if (game.phase === 'ready' || game.phase === 'over') begin()
  else jumpEdge = true
}

startBtn.addEventListener('click', begin)
pauseBtn.addEventListener('click', () => {
  togglePause(game)
  say()
})
bindSoundButton(soundBtn, Sound)

// 광고는 처음부터 게임과 놀이 방법 사이에 둔다 (/js/ad.js)
mountAd()
hall.show('all')

/* ---------- 키보드 ---------- */

const GAME_KEYS = new Set([...Object.values(KEYS).flat(), 'Space'])

window.addEventListener('keydown', (e) => {
  // 버튼에 포커스가 있을 때 스페이스·엔터는 그 버튼 몫이다 (가로채면 자판으로 버튼을 못 누른다).
  // 화살표·P·M 까지 넘기면 버튼을 한 번 누른 뒤로 조작이 통째로 먹통이 된다.
  const onControl = e.target instanceof Element && e.target.closest('button, a, input')
  if (onControl && (e.code === 'Space' || e.code === 'Enter')) return
  if (GAME_KEYS.has(e.code)) e.preventDefault() // 화살표·스페이스로 화면이 밀리지 않게
  if (e.code === 'Space' && !keys.has('Space')) pressJump() // 누르고 있는 동안 되풀이되는 keydown 은 무시
  if (e.code === 'KeyP') pauseBtn.click()
  if (e.code === 'KeyM') soundBtn.click()
  keys.add(e.code)
})
window.addEventListener('keyup', (e) => keys.delete(e.code))
window.addEventListener('blur', () => {
  keys.clear()
  for (const k of Object.keys(pad)) pad[k] = false
  releaseSwipe()
  touch = null // 손을 뗐다는 소식을 못 받고 돌아와도 다음 손가락을 받는다
})

/* ---------- 터치 조작판 ---------- */

for (const btn of document.querySelectorAll('[data-key]')) {
  const key = btn.dataset.key
  const press = (on) => (e) => {
    e.preventDefault()
    if (key === 'jump') {
      if (on) pressJump()
      return
    }
    pad[key] = on
  }
  btn.addEventListener('pointerdown', press(true))
  btn.addEventListener('pointerup', press(false))
  btn.addEventListener('pointercancel', press(false))
  btn.addEventListener('pointerleave', press(false))
  btn.addEventListener('contextmenu', (e) => e.preventDefault())
}

/* ---------- 게임 화면 밀기 (폰) ----------
   좌우로 밀면 손을 뗄 때까지 걷고, 위아래로 밀면 사다리, 위쪽 대각선은 그쪽으로 점프, 톡 치면 제자리 점프.
   방향을 읽을 때마다 기준점을 손가락 위치로 옮겨, 밀던 중에 방향을 바꾸면 바로 따라간다. */

let touch = null // { id, x, y, t, dir } - 화면에 대고 있는 손가락 하나. dir 이 없으면 아직 안 민 것(톡 치기 후보)
let overAt = 0 // 판이 끝난 때 - 톡톡 뛰다가 끝나면 바로 다음 톡에 끝 화면이 넘어가지 않게
const OVER_HOLD_MS = 700

function holdSwipe(dir) {
  const { hold, jump } = swipeKeys(dir)
  Object.assign(swipe, hold)
  if (jump) jumpEdge = true
}
function releaseSwipe() {
  Object.assign(swipe, swipeKeys(null).hold)
}

canvas.addEventListener('pointerdown', (e) => {
  // 마우스는 PC 의 키보드 조작을 돕는 클릭일 뿐이다 (누르면 뛰거나 판이 시작되면 곤란하다)
  if (touch || e.pointerType === 'mouse' || e.button !== 0) return // 두 번째 손가락도 무시
  e.preventDefault()
  try {
    canvas.setPointerCapture(e.pointerId) // 손가락이 화면 밖으로 나가도 계속 받는다
  } catch {
    /* 잡지 못해도 화면 안에서는 그대로 된다 */
  }
  touch = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), dir: null }
})
canvas.addEventListener('pointermove', (e) => {
  if (!touch || e.pointerId !== touch.id) return
  const dir = nextSwipe(touch.dir, e.clientX - touch.x, e.clientY - touch.y)
  if (!dir) return
  touch.x = e.clientX
  touch.y = e.clientY
  if (dir === touch.dir) return // 같은 쪽으로 계속 밀면 그대로 (대각선을 길게 밀어도 한 번만 뛴다)
  touch.dir = dir
  holdSwipe(dir) // 판이 멈춘 사이(맞음·통과)에도 손가락 방향을 따라 둔다 - 규칙 쪽이 그동안은 입력을 안 본다
})
function endTouch(e) {
  if (!touch || e.pointerId !== touch.id) return
  const tap = !touch.dir && performance.now() - touch.t < TAP_MS
  touch = null
  releaseSwipe()
  if (!tap || e.type !== 'pointerup') return
  if (game.phase === 'over' && performance.now() - overAt < OVER_HOLD_MS) return
  pressJump()
}
canvas.addEventListener('pointerup', endTouch)
canvas.addEventListener('pointercancel', endTouch)
canvas.addEventListener('lostpointercapture', endTouch) // 손을 뗀 소식이 다른 데로 새도 여기서 끝낸다
canvas.addEventListener('contextmenu', (e) => e.preventDefault())

/* ---------- 돌리기 ---------- */

let lastPhase = ''
const STEP = 1 / 120
const STILL = new Set(['ready', 'paused', 'over']) // 움직이는 게 없는 화면
let acc = 0
let last = 0
let lastStill = ''

function frame(ts) {
  if (!last) last = ts
  const rawDt = Math.min((ts - last) / 1000, 0.1)
  // 탭을 다시 열었을 때 한꺼번에 계산하지 않게 자른다. 전문가는 배속을 곱한다 -
  // 한 걸음(STEP) 크기는 그대로고 걸음 수만 늘어서 벽·적을 뚫고 지나가지 않는다
  acc += rawDt * speed()
  last = ts
  if (shakeMs > 0) shakeMs = Math.max(0, shakeMs - rawDt * 1000)
  for (let i = fxParts.length - 1; i >= 0; i--) {
    const pt = fxParts[i]
    pt.x += pt.vx * rawDt
    pt.y += pt.vy * rawDt
    pt.vy += 120 * rawDt
    pt.life -= pt.fade * rawDt
    if (pt.life <= 0) fxParts.splice(i, 1)
  }
  while (fxPopups.length && ts - fxPopups[0].t0 > fxPopups[0].dur) fxPopups.shift()
  while (acc >= STEP) {
    step(game, STEP, { left: held('left'), right: held('right'), up: held('up'), down: held('down'), jump: jumpEdge })
    jumpEdge = false
    acc -= STEP
  }
  drainEvents()
  showSpeed()
  // 단계 통과·되살아남은 알림 없이 넘어간다. 버튼 상태를 여기서 맞춘다.
  if (game.phase !== lastPhase) {
    lastPhase = game.phase
    if (game.phase === 'over') overAt = performance.now()
    say()
  }
  // 시작·멈춤·끝 화면은 그림이 그대로다. 바뀐 게 없으면 다시 칠하지 않는다.
  const still = STILL.has(game.phase) ? `${game.phase}|${game.score}|${game.lives}|${game.stage}|${best}` : ''
  if (!still || still !== lastStill) draw()
  lastStill = still
  requestAnimationFrame(frame)
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.phase === 'playing') {
    togglePause(game)
    say()
  }
  last = 0
})

resize()
window.addEventListener('resize', resize)
showMode()
say()
loadSkinImages().then(() => requestAnimationFrame(frame))
