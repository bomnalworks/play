// 봄날 종이비행기 - 화면·입력·소리 (규칙은 logic.js)
//
// 최고 기록(모드별)과 모드·소리 설정은 이 브라우저(localStorage)에만 남는다.
// (명예의 전당에 이니셜을 남길 때만 이니셜·기록·날짜를 순위표 서버에 보낸다 - /js/scores.js. 보통 모드만)
// 전문가 모드는 게임 시간을 빠르게 돌린다 - 배속은 logic.js expertSpeed (250m 마다 2%)
import { track, store } from '../../js/browser.js'
import { createSound, bindSoundButton, FANFARE } from '../../js/sound.js'
import { mountAd } from '../../js/ad.js'
import { createHall } from '../../js/scores.js'
import { createShare } from '../../js/share.js'
import { createShell } from '../../js/shell.js'
import { makeT } from '../../js/lang.js'
import * as dicts from './strings.js'
import { W, H, COL, PLANE_X, PLANE, createGame, start, step, meters, expertSpeed } from './logic.js'

// 최고 기록은 모드별로 따로 (보통은 예전 키 그대로)
const BEST_KEYS = { normal: 'bomnal-plane-best-v1', expert: 'bomnal-plane-expert-best-v1' }
const MODE_KEY = 'bomnal-plane-mode-v1'
const SPEEDUP_MS = 1300 // 빨라졌다는 글자가 떠 있는 시간
const SOUND_KEY = 'bomnal-plane-sound-v1'
const STEP = 1 / 120
const OVER_HOLD_MS = 700 // 부딪힌 직후 누르고 있던 손 때문에 바로 새 판이 열리지 않게

const TUNES = {
  start: [[523, 0.06, 0], [784, 0.08, 70]],
  crash: [[220, 0.12, 0], [150, 0.25, 90]],
  milestone: [[659, 0.06, 0], [784, 0.06, 65], [1047, 0.14, 130]],
  skim: [[988, 0.04, 0], [1319, 0.06, 45]],
  record: FANFARE,
}

const FONT = 'Pretendard, "Malgun Gothic", sans-serif'

// 날아간 거리에 따라 바뀌는 4가지 동굴 분위기(바이옴)
const BIOMES = [
  { from: 0, name: '아침 동굴', skyTop: '#1d1714', skyBot: '#2f241d', far: '#281f1a', wall: '#6b5240', wallEdge: '#a78360', stoneTip: '#b89069', glow: '#f6c667', mote: 'rgba(246, 198, 103, 0.55)' },
  { from: 200, name: '노을 협곡', skyTop: '#24151a', skyBot: '#4a261f', far: '#391d1d', wall: '#784437', wallEdge: '#de7a52', stoneTip: '#e89166', glow: '#f0805c', mote: 'rgba(255, 196, 132, 0.65)' },
  { from: 450, name: '별빛 동굴', skyTop: '#0e1322', skyBot: '#1d2740', far: '#161e34', wall: '#32425c', wallEdge: '#6d94bf', stoneTip: '#89b4de', glow: '#a8d4ff', mote: 'rgba(210, 232, 255, 0.78)' },
  { from: 750, name: '오로라 협곡', skyTop: '#0d1d1c', skyBot: '#1e3533', far: '#15292a', wall: '#2c544b', wallEdge: '#66c2a5', stoneTip: '#8ce0c4', glow: '#9bf0d1', mote: 'rgba(155, 240, 209, 0.8)' },
]
function biomeOf(m) {
  let b = BIOMES[0]
  for (const item of BIOMES) if (m >= item.from) b = item
  return b
}

const COLORS = {
  sky: '#1c1714',
  wall: '#6b5240',
  wallEdge: '#9a7656',
  stoneTip: '#a5815f', // 종유석 끝 (밑동은 벽 색에서 시작해 끝으로 갈수록 밝아진다)
  stoneShine: 'rgba(255, 240, 220, 0.2)',
  drip: 'rgba(190, 225, 245, 0.82)',
  plane: '#fffdf8',
  planeFold: '#dfd3c1',
  planeEdge: '#b8a58c',
  trail: 'rgba(255, 248, 232, 0.55)',
  hud: '#f3ece2',
  hudSoft: 'rgba(243, 236, 226, 0.75)',
  shade: 'rgba(20, 16, 13, 0.62)',
}

const t = makeT(dicts)
const $ = (sel) => document.querySelector(sel)
const canvas = $('#board')
const ctx = canvas.getContext('2d')
const startBtn = $('#start')
const soundBtn = $('#sound')
const statusBox = $('#status')
const modeBtns = { normal: $('#mode-normal'), expert: $('#mode-expert') }
const clockBox = $('#clock')

const Sound = createSound(SOUND_KEY, TUNES)
const hall = createHall('plane')
const share = createShare({ wrap: canvas.parentElement, game: t('봄날 종이비행기'), path: '/games/plane/' })
const shell = createShell({ gameId: 'plane' })
let mode = store.read(MODE_KEY, 'normal') === 'expert' ? 'expert' : 'normal'
let best = store.read(BEST_KEYS[mode], 0) || 0
// 방문 통계 이름 - 보통은 plane_start/plane_over, 전문가는 plane_expert_start/over
const eventName = (name) => (mode === 'expert' ? `plane_expert_${name}` : `plane_${name}`)
let runId = 0 // 판마다 하나씩 - 지난 판의 이니셜 창이 늦게 닫혀도 새 판에 공유 단추가 뜨지 않게
let speedUpAt = -Infinity // 전문가: 마지막으로 빨라진 때 (판 위에 잠깐 알린다)
let shownSpeed = 0

let game = createGame()
// 지금 배속 (보통은 1, 여유모드는 0.7배)
const speed = () => (mode === 'expert' ? expertSpeed(meters(game)) : 1) * (shell.isEasy() ? 0.7 : 1)
let overAt = 0
let newRecord = false
const trail = [] // 지나온 자리 (바람 리본 궤적)
const particles = [] // 바람·스파크·충돌 파편 입자
const popups = [] // "+아슬아슬!" / "200m 노을 협곡!" 연출 글자
let shakeMs = 0
let lastMilestone = 0
let lastBiomeName = BIOMES[0].name
let lastSkimAt = -Infinity
// 원경 반딧불이·별빛 고정 시드
const MOTES = Array.from({ length: 28 }, (_, i) => ({
  x: ((i * 137) % W),
  y: 28 + ((i * 73) % (H - 56)),
  r: 1 + (i % 3) * 0.7,
  sp: 0.18 + (i % 5) * 0.07,
  ph: i * 1.1,
}))

function spawnParticles(x, y, count, color, speedMin = 40, speedMax = 150) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2
    const sp = speedMin + Math.random() * (speedMax - speedMin)
    particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      r: 1.5 + Math.random() * 2.4,
      color,
      life: 1,
      fade: 1.3 + Math.random() * 0.9,
    })
  }
}

function addPopup(text, x, y, color = '#f6c667', size = 15) {
  popups.push({ text, x, y, color, size, t0: performance.now(), dur: 1150 })
}

/* ---------- 입력: 누르고 있는지만 본다 ---------- */

const pressing = new Set() // 지금 누르고 있는 것들 (손가락·마우스·키). 하나라도 있으면 오른다
const holding = () => pressing.size > 0

// 시작·다시 시작하는 누름은 오르기로 치지 않는다 - 새 판은 떨어지며 시작하고, 다음 누름부터 오른다
function press(id) {
  if (pressing.has(id)) return
  if (game.phase === 'ready') return begin()
  if (game.phase === 'over') {
    if (performance.now() - overAt > OVER_HOLD_MS) {
      reset()
      begin()
    }
    return
  }
  pressing.add(id)
}
const release = (id) => pressing.delete(id)

canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return
  e.preventDefault()
  try {
    canvas.setPointerCapture(e.pointerId) // 손가락이 화면 밖으로 나가도 떼는 순간을 받는다
  } catch {
    /* 못 잡아도 화면 안에서는 그대로 된다 */
  }
  press(`p${e.pointerId}`)
})
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  canvas.addEventListener(type, (e) => release(`p${e.pointerId}`))
}
canvas.addEventListener('contextmenu', (e) => e.preventDefault())

const FLY_KEYS = new Set(['Space', 'ArrowUp', 'KeyW'])
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return // Ctrl+W 같은 브라우저 단축키는 게임 몫이 아니다
  const onControl = e.target instanceof Element && e.target.closest('button, a, input')
  if (onControl && (e.code === 'Space' || e.code === 'Enter')) return // 버튼 위의 스페이스는 그 버튼 몫
  if (FLY_KEYS.has(e.code)) {
    e.preventDefault()
    press(e.code)
  }
  if (e.code === 'KeyM' && !e.repeat) soundBtn.click()
})
window.addEventListener('keyup', (e) => release(e.code))
window.addEventListener('blur', () => pressing.clear())

/* ---------- 한 판 ---------- */

function reset() {
  runId += 1
  share.hide()
  statusBox.textContent = ''
  game = createGame()
  trail.length = 0
  particles.length = 0
  popups.length = 0
  shakeMs = 0
  lastMilestone = 0
  lastBiomeName = BIOMES[0].name
  lastSkimAt = -Infinity
  lastTrail = 0
  newRecord = false
  shell.setTempo(shell.isEasy() ? 0.84 : 1)
  say()
}

function begin() {
  runId += 1
  share.hide()
  start(game)
  shownSpeed = speed()
  speedUpAt = -Infinity
  track(eventName('start'))
  Sound.play('start')
  canvas.focus({ preventScroll: true })
  say(t('출발! 누르고 있으면 오릅니다'))
}

function finish() {
  overAt = performance.now()
  shakeMs = 320
  spawnParticles(PLANE_X, game.y, 24, '#fffdf8', 60, 210)
  spawnParticles(PLANE_X, game.y, 14, biomeOf(meters(game)).glow, 40, 160)
  // 누른 채 부딪히면 곧 뜨는 명예의 전당 창이 떼는 순간을 가로챌 수 있다 - 다음 판까지 눌린 채로 남지 않게 비운다
  pressing.clear()
  const m = meters(game)
  newRecord = m > best
  if (newRecord) {
    best = m
    store.write(BEST_KEYS[mode], best)
  }
  track(eventName('over'))
  Sound.play(newRecord ? 'record' : 'crash')
  // 카드에 넣을 화면: 부딪힌 순간의 동굴 (끝 화면 글자 없이)
  drawScene()
  const shot = document.createElement('canvas')
  shot.width = canvas.width
  shot.height = canvas.height
  shot.getContext('2d').drawImage(canvas, 0, 0)
  const record = {
    mode,
    headline: `${m}m`,
    detail: [newRecord ? t('내 최고 기록') : t('최고 {n}m', { n: best }), mode === 'expert' && t('속도 ×{x}', { x: speed().toFixed(2) })].filter(Boolean).join(' · '),
    shot,
  }
  // 명예의 전당(보통 모드만) 이니셜 창이 닫힌 뒤 '기록 공유' 단추를 띄운다
  const run = runId
  const offered = mode === 'normal' ? hall.offer('all', m) : Promise.resolve() // 1~5등에 들면 이니셜을 받는다
  offered.then(() => {
    if (run === runId && game.phase === 'over') share.show(record)
  })
  say(newRecord ? t('{n}m, 최고 기록입니다', { n: m }) : t('{n}m 에서 부딪혔어요. 최고 {best}m', { n: m, best }))
}

startBtn.addEventListener('click', () => {
  if (game.phase !== 'ready') reset()
  begin()
})
bindSoundButton(soundBtn, Sound)

// 모드를 바꾸면 하던 판은 접고 시작 화면으로
function setMode(next) {
  if (next === mode) return
  mode = next
  store.write(MODE_KEY, mode)
  best = store.read(BEST_KEYS[mode], 0) || 0
  pressing.clear()
  reset()
  showMode()
  lastStill = ''
  say(mode === 'expert' ? t('전문가 모드. 250m 마다 2%씩 빨라집니다') : t('보통 모드'))
}
modeBtns.normal.addEventListener('click', () => setMode('normal'))
modeBtns.expert.addEventListener('click', () => setMode('expert'))

// 전문가 모드면 판 위에 지금 빠르기를 적는다
let shownClock = ''
function showMode() {
  for (const [m, btn] of Object.entries(modeBtns)) btn.setAttribute('aria-pressed', String(m === mode))
  clockBox.hidden = mode !== 'expert'
  showSpeed()
}
// 지금 배속 글자 - 매 프레임 불리니 글자가 그대로면 DOM 을 건드리지 않는다
function showSpeed() {
  const text = mode === 'expert' ? t('속도 ×{x}', { x: speed().toFixed(2) }) : ''
  if (text === shownClock) return
  shownClock = text
  clockBox.textContent = text
}

function say(text = '') {
  startBtn.textContent = game.phase === 'ready' ? t('시작') : t('다시')
  if (text) statusBox.textContent = text
}

/* ---------- 그리기 ---------- */

let dpr = 0
let lastStill = '' // 시작·끝 화면은 그림이 그대로다 - 바뀐 게 있을 때만 다시 칠한다
function resize() {
  const next = Math.min(window.devicePixelRatio || 1, 2)
  if (next === dpr) return
  dpr = next
  canvas.width = Math.round(W * dpr)
  canvas.height = Math.round(H * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  lastStill = '' // 크기를 다시 잡으면 그림이 지워진다 - 멈춘 화면도 다음 프레임에 다시 칠한다
}

function drawBackdrop(biome, now) {
  const sky = ctx.createLinearGradient(0, 0, 0, H)
  sky.addColorStop(0, biome.skyTop)
  sky.addColorStop(1, biome.skyBot)
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, W, H)

  // 오로라 협곡·별빛 동굴 은은한 빛 커튼
  if (biome.from >= 450) {
    const wave = Math.sin(now / 1200) * 18
    const aura = ctx.createLinearGradient(0, 20, W, H - 40)
    aura.addColorStop(0, 'rgba(102, 194, 165, 0)')
    aura.addColorStop(0.5, biome.from >= 750 ? 'rgba(102, 194, 165, 0.14)' : 'rgba(137, 180, 222, 0.11)')
    aura.addColorStop(1, 'rgba(168, 120, 240, 0)')
    ctx.fillStyle = aura
    ctx.beginPath()
    ctx.moveTo(0, H * 0.25 + wave)
    ctx.bezierCurveTo(W * 0.35, H * 0.12 - wave, W * 0.65, H * 0.55 + wave, W, H * 0.3 - wave)
    ctx.lineTo(W, H * 0.72)
    ctx.lineTo(0, H * 0.72)
    ctx.closePath()
    ctx.fill()
  }

  // 원경 패럴랙스 동굴 실루엣
  const px = (game.dist * 0.22) % 120
  ctx.fillStyle = biome.far
  ctx.beginPath()
  ctx.moveTo(0, H)
  for (let x = -120; x <= W + 120; x += 60) {
    const peak = 42 + Math.sin((x + game.dist * 0.22) * 0.025) * 26
    ctx.lineTo(x - px, H - peak)
  }
  ctx.lineTo(W, H)
  ctx.closePath()
  ctx.fill()

  // 패럴랙스 반딧불이·별빛 입자
  ctx.fillStyle = biome.mote
  for (const m of MOTES) {
    const mx = ((m.x - game.dist * m.sp) % W + W) % W
    const my = m.y + Math.sin(now / 700 + m.ph) * 4
    const pulse = 0.45 + 0.55 * Math.sin(now / 420 + m.ph)
    ctx.globalAlpha = pulse
    ctx.beginPath()
    ctx.arc(mx, my, m.r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

function drawCave(biome) {
  const off = game.dist
  const cols = game.cols
  // 위 벽: 화면 위 끝에서 벽 아랫선까지, 아래 벽: 벽 윗선에서 화면 아래 끝까지
  for (const [edge, end] of [['top', 0], ['bottom', H]]) {
    ctx.beginPath()
    ctx.moveTo(cols[0].x - off, end)
    for (const c of cols) ctx.lineTo(c.x - off, c[edge])
    ctx.lineTo(cols[cols.length - 1].x - off, end)
    ctx.closePath()
    ctx.fillStyle = biome.wall
    ctx.fill()
    ctx.beginPath()
    cols.forEach((c, i) => (i ? ctx.lineTo(c.x - off, c[edge]) : ctx.moveTo(c.x - off, c[edge])))
    ctx.strokeStyle = biome.wallEdge
    ctx.lineWidth = 3
    ctx.stroke()
  }
  for (const p of game.pillars) drawStone(p, p.x - off, biome)
}

// 종유석: 벽에서 자라 나와 끝으로 가늘어지는 삼각형 (부딪히는 모양 logic.js stoneHits 와 같다)
function drawStone(p, x, biome) {
  if (x > W || x + p.w < 0) return
  const down = p.hang === 'top' ? 1 : -1 // 끝이 아래(천장 종유석)인가 위(바닥 석순)인가
  const { baseL, baseR, tip } = p
  const base = down > 0 ? Math.min(baseL, baseR) : Math.max(baseL, baseR)
  const far = base - down * 40 // 밑동 위쪽을 벽 속까지 칠해 벽과 한 덩어리로 보이게
  const cx = x + p.w / 2
  ctx.beginPath()
  ctx.moveTo(x, far)
  ctx.lineTo(x, baseL)
  ctx.lineTo(cx, tip)
  ctx.lineTo(x + p.w, baseR)
  ctx.lineTo(x + p.w, far)
  ctx.closePath()
  const shade = ctx.createLinearGradient(0, base, 0, tip)
  shade.addColorStop(0, biome.wall)
  shade.addColorStop(1, biome.stoneTip)
  ctx.fillStyle = shade
  ctx.fill()
  // 테두리는 비스듬한 두 변만 (밑동은 벽에 묻힌다)
  ctx.beginPath()
  ctx.moveTo(x, baseL)
  ctx.lineTo(cx, tip)
  ctx.lineTo(x + p.w, baseR)
  ctx.strokeStyle = biome.wallEdge
  ctx.lineWidth = 2
  ctx.stroke()
  // 왼쪽 면에 빛 한 줄
  ctx.beginPath()
  ctx.moveTo(x + p.w * 0.25, baseL + (tip - baseL) * 0.5)
  ctx.lineTo(cx - 1, tip - down * 8)
  ctx.strokeStyle = COLORS.stoneShine
  ctx.lineWidth = 3
  ctx.stroke()
  // 천장 종유석 끝에 맺힌 물방울
  if (down > 0) {
    ctx.beginPath()
    ctx.arc(cx, tip + 3, 1.8, 0, Math.PI * 2)
    ctx.fillStyle = COLORS.drip
    ctx.fill()
  }
}

function drawPlane(biome) {
  // 빛나는 바람 리본 궤적
  if (trail.length > 1) {
    ctx.save()
    ctx.lineCap = 'round'
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1]
      const b = trail[i]
      const ax = PLANE_X - (game.dist - a.d)
      const bx = PLANE_X - (game.dist - b.d)
      if (bx < 0) continue
      const ratio = i / trail.length
      ctx.beginPath()
      ctx.moveTo(ax, a.y)
      ctx.lineTo(bx, b.y)
      ctx.strokeStyle = biome.glow
      ctx.globalAlpha = ratio * 0.45
      ctx.lineWidth = 1.2 + ratio * 3.4
      ctx.stroke()
    }
    ctx.restore()
  }
  ctx.save()
  ctx.translate(PLANE_X, game.y)
  ctx.rotate(game.tilt)
  const L = PLANE.len / 2
  // 상승 시 은은한 빛 무리
  if (holding() && game.phase === 'playing') {
    ctx.save()
    ctx.globalAlpha = 0.28
    ctx.fillStyle = biome.glow
    ctx.beginPath()
    ctx.ellipse(-L * 0.4, 0, L * 0.9, PLANE.half * 1.4, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  // 종이비행기: 위 날개(밝게)와 아래 접힌 면(음영) + 봄날 코랄 포인트 줄
  ctx.beginPath()
  ctx.moveTo(L + 2, 0)
  ctx.lineTo(-L, -PLANE.half - 3)
  ctx.lineTo(-L * 0.42, 0)
  ctx.closePath()
  ctx.fillStyle = COLORS.plane
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(L + 2, 0)
  ctx.lineTo(-L * 0.42, 0)
  ctx.lineTo(-L * 0.85, PLANE.half + 1)
  ctx.closePath()
  ctx.fillStyle = COLORS.planeFold
  ctx.fill()
  // 가운데 접힘선 강조
  ctx.beginPath()
  ctx.moveTo(L + 1, 0)
  ctx.lineTo(-L * 0.85, -PLANE.half * 0.35)
  ctx.strokeStyle = '#de5b33'
  ctx.lineWidth = 1.6
  ctx.stroke()
  ctx.restore()
}

function drawParticles() {
  for (const p of particles) {
    ctx.save()
    ctx.globalAlpha = Math.max(0, p.life)
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
}

function drawPopups(now) {
  for (const p of popups) {
    const k = (now - p.t0) / p.dur
    if (k < 0 || k >= 1) continue
    ctx.save()
    ctx.globalAlpha = k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85
    ctx.font = `800 ${p.size}px ${FONT}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = p.color
    ctx.fillText(p.text, p.x, p.y - k * 28)
    ctx.restore()
  }
}

function drawHud(biome) {
  ctx.fillStyle = COLORS.hud
  ctx.font = `800 18px ${FONT}`
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText(`${meters(game)}m`, 12, 10)
  ctx.font = `600 11px ${FONT}`
  ctx.fillStyle = biome.glow
  ctx.fillText(t(biome.name), 12, 31)
  ctx.font = `13px ${FONT}`
  ctx.textAlign = 'right'
  ctx.fillStyle = COLORS.hudSoft
  ctx.fillText(t('최고 {n}m', { n: best }), W - 12, 12)
}

function drawCenter(lines) {
  ctx.fillStyle = COLORS.shade
  ctx.fillRect(0, H / 2 - 54, W, 108)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  lines.forEach(([text, size, color], i) => {
    ctx.font = `${size >= 20 ? 700 : 400} ${size}px ${FONT}`
    ctx.fillStyle = color
    ctx.fillText(text, W / 2, H / 2 - 22 + i * 28)
  })
}

// 동굴·비행기·점수판 (가운데 글자 없이 - 공유 카드도 이것만 쓴다)
function drawScene() {
  const now = performance.now()
  const biome = biomeOf(meters(game))
  ctx.save()
  if (shakeMs > 0) {
    const mag = (shakeMs / 320) * 6
    ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2)
  }
  drawBackdrop(biome, now)
  drawCave(biome)
  drawPlane(biome)
  drawParticles()
  drawPopups(now)
  drawHud(biome)
  ctx.restore()
}

// 전문가: 빨라진 순간 점수판 아래에 잠깐 "빨라져요 ×1.12"
function drawSpeedUp() {
  const p = (performance.now() - speedUpAt) / SPEEDUP_MS
  if (p < 0 || p >= 1) return
  ctx.globalAlpha = p < 0.15 ? p / 0.15 : p > 0.7 ? (1 - p) / 0.3 : 1
  ctx.font = `700 16px ${FONT}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  ctx.fillStyle = '#e0b35a'
  ctx.fillText(t('빨라져요 ×{x}', { x: shownSpeed.toFixed(2) }), W / 2, 40)
  ctx.globalAlpha = 1
}

function draw() {
  drawScene()
  if (game.phase === 'playing') drawSpeedUp()
  if (game.phase === 'ready') {
    drawCenter([[t('봄날 종이비행기'), 22, COLORS.hud], [t('누르고 있으면 올라요'), 14, COLORS.hudSoft], [t('눌러서 시작'), 14, COLORS.hudSoft]])
  } else if (game.phase === 'over') {
    const again = performance.now() - overAt > OVER_HOLD_MS ? t('눌러서 다시') : ''
    drawCenter([
      [`${meters(game)}m`, 26, COLORS.hud],
      [newRecord ? t('최고 기록!') : t('최고 {n}m', { n: best }), 14, newRecord ? '#e0b35a' : COLORS.hudSoft],
      [again, 14, COLORS.hudSoft],
    ])
  }
}

/* ---------- 돌리기 ---------- */

let acc = 0
let last = 0
let lastTrail = 0
function frame(ts) {
  if (!last) last = ts
  const rawDt = Math.min((ts - last) / 1000, 0.1)
  // 탭을 다시 열었을 때 한꺼번에 계산하지 않게 자른다. 전문가는 배속을 곱한다 -
  // 한 걸음(STEP) 크기는 그대로고 걸음 수만 늘어서 벽·종유석을 뚫고 지나가지 않는다
  acc += rawDt * speed()
  last = ts
  if (shakeMs > 0) shakeMs = Math.max(0, shakeMs - rawDt * 1000)
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]
    p.x += p.vx * rawDt
    p.y += p.vy * rawDt
    p.life -= p.fade * rawDt
    if (p.life <= 0) particles.splice(i, 1)
  }
  while (popups.length && ts - popups[0].t0 > popups[0].dur) popups.shift()
  while (acc >= STEP) {
    const was = game.phase
    step(game, STEP, { hold: holding() })
    if (was === 'playing' && game.phase === 'over') finish()
    acc -= STEP
  }
  if (game.phase === 'playing') {
    const m = meters(game)
    const biome = biomeOf(m)
    // 거리별 BGM 템포 살짝 가속 + 100m 마일스톤 & 바이옴 전환 알림
    shell.setTempo((shell.isEasy() ? 0.84 : 1) * Math.min(1.18, 1 + m / 2500))
    const mile = Math.floor(m / 100) * 100
    if (mile >= 100 && mile > lastMilestone) {
      lastMilestone = mile
      Sound.play('milestone')
      spawnParticles(PLANE_X, game.y, 12, biome.glow, 40, 120)
      addPopup(`✨ ${mile}m`, W / 2, 72, biome.glow, 18)
    }
    if (biome.name !== lastBiomeName) {
      lastBiomeName = biome.name
      addPopup(`🌟 ${t(biome.name)}`, W / 2, 98, '#fffdf8', 16)
    }
    // 종유석 아슬아슬 스침 연출 (시각적 쾌감, 판정은 그대로)
    if (ts - lastSkimAt > 900) {
      for (const p of game.pillars) {
        const px = p.x - game.dist + p.w / 2
        if (Math.abs(px - PLANE_X) < 16 && Math.abs(p.tip - game.y) < 28) {
          lastSkimAt = ts
          Sound.play('skim')
          spawnParticles(PLANE_X + 8, game.y, 8, '#f6c667', 50, 130)
          addPopup(t('아슬아슬!'), PLANE_X + 12, game.y - 18, '#f6c667', 13)
          break
        }
      }
    }
    // 상승 중 은은한 바람 입자
    if (holding() && Math.random() < 0.35) {
      particles.push({ x: PLANE_X - 10, y: game.y + (Math.random() - 0.5) * 6, vx: -70 - Math.random() * 40, vy: 10 + (Math.random() - 0.5) * 20, r: 1.4, color: biome.glow, life: 0.7, fade: 2.2 })
    }
  }
  if (mode === 'expert' && game.phase === 'playing' && speed() > shownSpeed) {
    shownSpeed = speed()
    speedUpAt = performance.now()
  }
  showSpeed()
  if (game.phase === 'playing' && game.dist - lastTrail > COL) {
    lastTrail = game.dist
    trail.push({ d: game.dist, y: game.y })
    if (trail.length > 24) trail.shift()
  }
  const busy = game.phase === 'playing' || particles.length > 0 || popups.length > 0 || shakeMs > 0
  const still = busy ? '' : `${game.phase}|${best}|${performance.now() - overAt > OVER_HOLD_MS}`
  if (!still || still !== lastStill) draw()
  lastStill = still
  requestAnimationFrame(frame)
}

// 다른 탭으로 가면 손을 뗀 것으로 본다 (돌아왔을 때 혼자 계속 오르지 않게)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pressing.clear()
  last = 0
})

resize()
window.addEventListener('resize', resize)
showMode()
say()
requestAnimationFrame(frame)
hall.show('all')
// 광고는 처음부터 게임과 놀이 방법 사이에 둔다 (/js/ad.js)
mountAd()
