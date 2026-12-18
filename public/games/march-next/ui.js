// 봄날 숫자 행진 v16 시험판 - 그림·소리·손가락. 규칙은 logic.js.
//
// 90초 동안 1단계부터 이어 간다. 지면 같은 단계를 다시, 이기면 다음 단계 (시간은 계속 흐른다).
// 시험판이라 명예의 전당에는 안 올리고, 최고 점수만 이 브라우저에 남긴다.
import { store, track } from '../../js/browser.js'
import { createSound, bindSoundButton, FANFARE, GO, TIME_UP } from '../../js/sound.js'
import { celebrate, calm } from '../../js/celebrate.js'
import { createNinety, startNinety, pauseNinety, remainingMs, mountNinetyBar } from '../../js/ninety.js'
import {
  W, H, ROAD_L, ROAD_R, MID, ARMY_Y, BOARD_GAP, RANGE,
  createRun, step, dps, clearBonus, sideOf,
} from './logic.js?v=16'

export const VERSION = 16
const BEST_KEY = 'bomnal-march-next-best-v1'

const LIGHT = {
  grass: '#2c4a38', grassDark: '#24402f', road: '#c96f4e', roadDark: '#b85f3f', edge: '#e9dcc0', dash: 'rgba(250,243,227,0.45)',
  cream: '#faf3e3', ink: '#2a1c14', soft: '#d8cbb2',
  plus: '#3f8fd0', plusDark: '#2c6ea6', minus: '#d95f43', minusDark: '#a8432f', times: '#e8b84f', timesDark: '#a77a1f',
  soldier: '#3f8fd0', soldierDark: '#2a5f8c', helmet: '#e9dcc0', face: '#f2d5ae',
  enemy: '#c4473a', enemyDark: '#8f2f26', enemyHelmet: '#5a2a22',
  boss: '#7a4c8f', bossDark: '#4e2f5e', barrel: '#a8743c', barrelDark: '#7a5228', barrelTop: '#c99a5e',
  arrow: '#f6d27a', shade: 'rgba(23, 42, 32, 0.9)', gold: '#e8c15f', good: '#7fd39a', bad: '#ff9b84',
}
const DARK = { ...LIGHT, grass: '#22402f', grassDark: '#1b3526', road: '#bd6545', roadDark: '#a95538' }
let LOOK = document.documentElement.classList.contains('dark') ? DARK : LIGHT

const TUNES = {
  board: [[880, 0.025, 0]],
  up: [[660, 0.05, 0], [990, 0.07, 50]],
  down: [[262, 0.07, 0], [196, 0.09, 60]],
  flip: [[523, 0.04, 0], [784, 0.04, 50], [1047, 0.07, 100]],
  reward: [[784, 0.05, 0], [1047, 0.05, 60], [1319, 0.08, 120]],
  clash: [[150, 0.08, 0], [110, 0.1, 70]],
  win: FANFARE,
  go: GO,
  over: TIME_UP,
}

const $ = (sel) => document.querySelector(sel)
const canvas = $('#board')
const ctx = canvas.getContext('2d')
const confetti = $('#confetti')
const levelBox = $('#level')
const countBox = $('#count')
const statusBox = $('#status')
const sound = createSound('bomnal-march-sound-v1', TUNES)
bindSoundButton($('#sound'), sound)
const ninetyBar = mountNinetyBar($('#ninety'), { scoreText: '0점' })

let dpr = 1
function fitCanvas() {
  dpr = Math.min(2.5, window.devicePixelRatio || 1)
  canvas.width = Math.round(W * dpr)
  canvas.height = Math.round(H * dpr)
}
fitCanvas()
window.matchMedia?.('(resolution: 1dppx)')?.addEventListener?.('change', fitCanvas)

// ─── 판 상태 ───
let mode = 'ready' // ready | play | pause (단계 사이 잠깐) | end
let level = 1
let run = createRun(1)
let wantX = MID
let ninety = createNinety()
let score = 0
let best = store.read(BEST_KEY, 0) || 0
let pauseUntil = 0
let banner = null // { text, sub, color, until }
let fx = [] // 떠오르는 글자
let sparks = []
let arrows = []
let arrowCarry = 0
let shake = 0
let lastNow = 0
let clashes = 0
let meleeAt = 0
let meleeLost = 0

const say = (text) => (statusBox.textContent = text)
const fmt = (n) => Math.max(0, Math.round(n)).toLocaleString('ko-KR')

function startGame(now) {
  level = 1
  score = 0
  run = createRun(1)
  wantX = MID
  ninety = createNinety()
  startNinety(ninety, now)
  fx = []
  sparks = []
  arrows = []
  mode = 'play'
  banner = { text: '1단계', sub: '병사를 불려 대장을 넘으세요', color: LOOK.cream, until: now + 1400 }
  sound.play('go')
  track('march_next_start')
  say('시작! 90초 동안 단계를 이어 가며 점수를 모으세요')
}

function nextRun(now, L) {
  level = L
  run = createRun(L)
  wantX = MID
  arrows = []
  mode = 'play'
  banner = { text: `${L}단계`, sub: '', color: LOOK.cream, until: now + 1100 }
}

function finish(now) {
  mode = 'end'
  pauseNinety(ninety, now)
  if (score > best) {
    best = score
    store.write(BEST_KEY, best)
  }
  sound.play('over')
  track('march_next_end')
  say(`90초 끝! ${fmt(score)}점, ${level}단계까지 왔어요`)
}

// ─── 입력: 누른 채 좌우로 끈 만큼만 움직인다 ───
let drag = null
const toX = (clientX) => {
  const r = canvas.getBoundingClientRect()
  return ((clientX - r.left) / r.width) * W
}
canvas.addEventListener('pointerdown', (e) => {
  const now = performance.now()
  if (mode === 'ready' || (mode === 'end' && now > pauseUntil)) {
    startGame(now)
  }
  canvas.setPointerCapture?.(e.pointerId)
  drag = { id: e.pointerId, from: toX(e.clientX), x0: wantX }
})
canvas.addEventListener('pointermove', (e) => {
  if (!drag || drag.id !== e.pointerId) return
  wantX = clampX(drag.x0 + (toX(e.clientX) - drag.from) * 1.3)
})
const endDrag = (e) => {
  if (drag && drag.id === e.pointerId) drag = null
}
canvas.addEventListener('pointerup', endDrag)
canvas.addEventListener('pointercancel', endDrag)
const keys = new Set()
canvas.addEventListener('keydown', (e) => {
  if (['ArrowLeft', 'ArrowRight', 'a', 'd', 'A', 'D'].includes(e.key)) {
    keys.add(e.key.toLowerCase().replace('arrow', ''))
    e.preventDefault()
  }
  if ((e.key === 'Enter' || e.key === ' ') && (mode === 'ready' || mode === 'end')) {
    startGame(performance.now())
    e.preventDefault()
  }
  if (e.key === 'm' || e.key === 'M') $('#sound').click()
})
canvas.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase().replace('arrow', '')))
const clampX = (x) => Math.max(ROAD_L + 22, Math.min(ROAD_R - 22, x))

$('#again').addEventListener('click', () => {
  startGame(performance.now())
  canvas.focus()
})
document.addEventListener('visibilitychange', () => {
  if (mode !== 'play' && mode !== 'pause') return
  if (document.hidden) pauseNinety(ninety, performance.now())
  else startNinety(ninety, performance.now())
})

// ─── 일어난 일 → 글자·소리·불꽃 ───
const sy = (d) => ARMY_Y - (d - run.dist)
const laneX = (side) => (side === 'left' ? (ROAD_L + MID) / 2 : (MID + ROAD_R) / 2)
function float(x, y, text, color, size = 22) {
  fx.push({ x, y, text, color, size, born: lastNow, life: 900 })
}
function burst(x, y, color, k = 12) {
  if (calm()) return
  for (let i = 0; i < k; i++) {
    const a = Math.random() * Math.PI * 2
    const v = 60 + Math.random() * 140
    sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, color, born: lastNow, life: 500 + Math.random() * 300 })
  }
}
function react(ev, now) {
  if (ev.kind === 'board') {
    float(run.x + (Math.random() - 0.5) * 30, ARMY_Y - 50, `+${ev.k}`, LOOK.good, 16)
    sound.play('board')
  } else if (ev.kind === 'gate') {
    const good = ev.delta >= 0
    float(run.x, ARMY_Y - 60, `${good ? '+' : '−'}${fmt(Math.abs(ev.delta))}`, good ? LOOK.good : LOOK.bad, 30)
    burst(run.x, ARMY_Y - 30, good ? LOOK.plus : LOOK.minus, 16)
    sound.play(good ? 'up' : 'down')
    if (!good) shake = 8
  } else if (ev.kind === 'flip') {
    float(laneX(ev.side), sy(ev.it.d) - 30, '뒤집혔다!', LOOK.gold, 20)
    burst(laneX(ev.side), sy(ev.it.d), LOOK.gold, 14)
    sound.play('flip')
  } else if (ev.kind === 'reward') {
    float(barrelX(ev.it.side), sy(ev.it.d) - 20, `병사 +${ev.n}`, LOOK.good, 24)
    burst(barrelX(ev.it.side), sy(ev.it.d), LOOK.barrelTop, 20)
    sound.play('reward')
  } else if (ev.kind === 'power') {
    float(barrelX('left') + 30, sy(ev.it.d) - 20, `화력 ×${ev.power.toFixed(2).replace(/0$/, '')}`, LOOK.gold, 24)
    burst(barrelX('left'), sy(ev.it.d), LOOK.gold, 22)
    sound.play('flip')
  } else if (ev.kind === 'wiped') {
    float(MID, sy(ev.it.d) - 20, '적 군단 전멸!', LOOK.gold, 24)
    burst(MID, sy(ev.it.d), LOOK.enemy, 24)
    sound.play('up')
  } else if (ev.kind === 'fight') {
    float(MID, ARMY_Y - 90, ev.it.type === 'boss' ? '대장과 맞붙었다!' : '맞붙었다!', LOOK.bad, 24)
    burst(run.x, ARMY_Y - 30, LOOK.enemy, 26)
    shake = 10
    clashes++
    sound.play('clash')
  } else if (ev.kind === 'bossdown') {
    float(MID, ARMY_Y - 90, '대장 0!', LOOK.gold, 30)
    burst(MID, ARMY_Y - 60, LOOK.boss, 40)
    shake = 14
  }
}

// ─── 한 프레임 ───
function tick(now) {
  const dt = Math.min(0.05, Math.max(0, (now - (lastNow || now)) / 1000))
  lastNow = now
  if (keys.has('left') || keys.has('a')) wantX = clampX(wantX - 420 * dt)
  if (keys.has('right') || keys.has('d')) wantX = clampX(wantX + 420 * dt)

  if (mode === 'play') {
    const before = run.n
    // 부대는 손가락을 빠르게 따라간다 (순간이동은 아니게)
    const x = run.x + Math.max(-900 * dt, Math.min(900 * dt, wantX - run.x))
    step(run, dt, x)
    for (const ev of run.events) react(ev, now)
    run.events.length = 0
    if (run.target) spawnArrows(dt)
    if (run.fight) {
      if (run.n < before) meleeLost += before - run.n
      if (now - meleeAt > 160) {
        meleeAt = now
        if (meleeLost > 0) float(run.x + (Math.random() - 0.5) * 60, ARMY_Y - 40, `−${fmt(meleeLost)}`, LOOK.bad, 16)
        meleeLost = 0
        burst(MID + (Math.random() - 0.5) * 140, ARMY_Y - 70, LOOK.enemy, 5)
        shake = Math.max(shake, 4)
      }
    } else meleeLost = 0
    if (run.over === 'win') {
      const gain = clearBonus(level, run.n)
      score += run.kills + gain
      banner = { text: '통과!', sub: `병사 ${fmt(run.n)} 남음 · +${fmt(run.kills + gain)}점`, color: LOOK.gold, until: now + 1300 }
      sound.play('win')
      if (!calm()) celebrate(confetti, { duration: 1200 })
      say(`${level}단계 통과! 병사 ${fmt(run.n)} 남음`)
      mode = 'pause'
      pauseUntil = now + 1300
      run.next = level + 1
    } else if (run.over === 'lose') {
      score += run.kills
      const why = run.why === 'boss' ? '대장을 못 넘었어요' : run.why === 'horde' ? '적 군단에 밀렸어요' : '병사가 다 사라졌어요'
      banner = { text: why, sub: '같은 단계를 다시', color: LOOK.bad, until: now + 1300 }
      say(`${why}. ${level}단계를 다시 합니다`)
      mode = 'pause'
      pauseUntil = now + 1300
      run.next = level
    }
  } else if (mode === 'pause' && now >= pauseUntil) {
    nextRun(now, run.next)
  }
  if ((mode === 'play' || mode === 'pause') && remainingMs(ninety, now) <= 0) finish(now)

  levelBox.textContent = `${level}단계`
  countBox.textContent = run.power > 1.001 ? `병사 ${fmt(run.n)} · 화력 ×${run.power.toFixed(2).replace(/0$/, '')}` : `병사 ${fmt(run.n)}`
  const shown = mode === 'play' || mode === 'pause' ? score + (mode === 'play' ? run.kills : 0) : score
  ninetyBar.update(ninety, now, `${fmt(shown)}점`)
  draw(now)
  requestAnimationFrame(tick)
}

function spawnArrows(dt) {
  if (calm()) return
  const t = run.target
  arrowCarry += Math.min(40, 4 + dps(run.n, run.power) * 0.5) * dt
  while (arrowCarry >= 1) {
    arrowCarry -= 1
    const spot = armySpot(Math.floor(Math.random() * Math.min(run.n, 60)))
    const tx = t.type === 'barrel' ? barrelX(t.side) : t.type === 'fork' ? laneX(sideOf(run.x)) : run.x + (Math.random() - 0.5) * 120
    arrows.push({ x0: run.x + spot.x, y0: ARMY_Y + spot.y - 10, tx: tx + (Math.random() - 0.5) * 30, d: t.d, born: lastNow })
  }
}

// ─── 그림 ───
function rr(x, y, w, h, r) {
  ctx.beginPath()
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r)
  else ctx.rect(x, y, w, h)
}
function label(text, x, y, { size = 18, color = LOOK.cream, bg = 'rgba(30,20,14,0.72)', pad = 6 } = {}) {
  ctx.font = `800 ${size}px Pretendard, system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const w = ctx.measureText(text).width + pad * 2
  if (bg) {
    ctx.fillStyle = bg
    rr(x - w / 2, y - size * 0.7, w, size * 1.4, size * 0.5)
    ctx.fill()
  }
  ctx.fillStyle = color
  ctx.fillText(text, x, y + 1)
}

function drawGround() {
  ctx.fillStyle = LOOK.grass
  ctx.fillRect(0, 0, W, H)
  // 풀밭 무늬 (걸은 만큼 흐른다)
  ctx.fillStyle = LOOK.grassDark
  const off = run.dist % 80
  for (let y = -80 + off; y < H; y += 80) {
    ctx.fillRect(0, y, ROAD_L, 40)
    ctx.fillRect(ROAD_R, y + 40, W - ROAD_R, 40)
  }
  ctx.fillStyle = LOOK.road
  ctx.fillRect(ROAD_L, 0, ROAD_R - ROAD_L, H)
  // 돌길 줄눈
  ctx.strokeStyle = LOOK.roadDark
  ctx.lineWidth = 1
  const off2 = run.dist % 36
  for (let y = -36 + off2; y < H; y += 36) {
    ctx.beginPath()
    ctx.moveTo(ROAD_L, y)
    ctx.lineTo(ROAD_R, y)
    ctx.stroke()
  }
  // 가운데 갈림 선
  ctx.strokeStyle = LOOK.dash
  ctx.lineWidth = 3
  ctx.setLineDash([16, 14])
  ctx.lineDashOffset = -run.dist
  ctx.beginPath()
  ctx.moveTo(MID, 0)
  ctx.lineTo(MID, H)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = LOOK.edge
  ctx.fillRect(ROAD_L - 5, 0, 5, H)
  ctx.fillRect(ROAD_R, 0, 5, H)
}

function gateColors(o) {
  if (o.op === 'x') return [LOOK.times, LOOK.timesDark, LOOK.ink]
  if (o.op === '-') return [LOOK.minus, LOOK.minusDark, LOOK.cream]
  return [LOOK.plus, LOOK.plusDark, LOOK.cream]
}
function gateText(o) {
  if (o.op === 'x') return `×${o.v}`
  return `${o.op === '-' ? '−' : '+'}${fmt(o.v)}`
}
function drawGate(o, side, y, aimed) {
  const x0 = side === 'left' ? ROAD_L + 6 : MID + 6
  const w = MID - ROAD_L - 12
  const [fill, dark, ink] = gateColors(o)
  ctx.globalAlpha = 0.9
  ctx.fillStyle = dark
  rr(x0, y - 22, w, 44, 10)
  ctx.fill()
  ctx.fillStyle = fill
  rr(x0, y - 22, w, 38, 10)
  ctx.fill()
  ctx.globalAlpha = 1
  if (aimed) {
    ctx.strokeStyle = LOOK.gold
    ctx.lineWidth = 3
    rr(x0 - 2, y - 24, w + 4, 48, 12)
    ctx.stroke()
  }
  ctx.font = '900 26px Pretendard, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = ink
  ctx.fillText(gateText(o), x0 + w / 2, y - 3)
}
function drawRail(o, side, d) {
  const x0 = side === 'left' ? ROAD_L + 14 : MID + 14
  const w = MID - ROAD_L - 28
  for (let i = o.m - 1; i >= o.got; i--) {
    const y = sy(d + i * BOARD_GAP)
    if (y < -30 || y > H + 30) continue
    ctx.fillStyle = LOOK.plusDark
    rr(x0, y - 11, w, 24, 6)
    ctx.fill()
    ctx.fillStyle = LOOK.plus
    rr(x0, y - 11, w, 20, 6)
    ctx.fill()
    ctx.font = '900 16px Pretendard, system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = LOOK.cream
    ctx.fillText(`+${o.k}`, x0 + w / 2, y - 1)
  }
}
const barrelX = (side) => (side === 'left' ? ROAD_L + 34 : ROAD_R - 34)
function drawBarrel(it) {
  const x = barrelX(it.side)
  const y = sy(it.d)
  ctx.fillStyle = 'rgba(0,0,0,0.25)'
  ctx.beginPath()
  ctx.ellipse(x, y + 26, 30, 8, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = LOOK.barrelDark
  rr(x - 28, y - 24, 56, 50, 12)
  ctx.fill()
  ctx.fillStyle = LOOK.barrel
  rr(x - 25, y - 24, 50, 46, 12)
  ctx.fill()
  ctx.fillStyle = LOOK.barrelTop
  ctx.fillRect(x - 25, y - 12, 50, 4)
  ctx.fillRect(x - 25, y + 8, 50, 4)
  label(fmt(it.hp), x, y - 1, { size: 20, bg: null })
  if (it.col === 'weapon') {
    // 무기 통: 금빛 활과 화력 표시
    drawBow(x, y - 44)
    label(`화력 +${Math.round(it.pow * 100)}%`, x, y - 68, { size: 13, color: LOOK.gold, bg: 'rgba(30,20,14,0.82)', pad: 6 })
  } else {
    // 병사 통: 병사 묶음
    drawSoldier(x - 12, y - 40, 0.8)
    drawSoldier(x + 12, y - 40, 0.8)
    label(`+${it.reward}`, x, y - 64, { size: 15, color: LOOK.cream, bg: 'rgba(42,95,140,0.92)', pad: 7 })
  }
}
function drawBow(x, y) {
  ctx.save()
  ctx.translate(x, y)
  ctx.strokeStyle = LOOK.gold
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(-4, 0, 14, -Math.PI / 2.4, Math.PI / 2.4)
  ctx.stroke()
  ctx.lineWidth = 1.5
  ctx.strokeStyle = LOOK.cream
  ctx.beginPath()
  ctx.moveTo(-4 + 14 * Math.cos(-Math.PI / 2.4), 14 * Math.sin(-Math.PI / 2.4))
  ctx.lineTo(-4 + 14 * Math.cos(Math.PI / 2.4), 14 * Math.sin(Math.PI / 2.4))
  ctx.stroke()
  ctx.strokeStyle = LOOK.gold
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(-6, 0)
  ctx.lineTo(16, 0)
  ctx.stroke()
  ctx.fillStyle = LOOK.gold
  ctx.beginPath()
  ctx.moveTo(20, 0)
  ctx.lineTo(13, -4)
  ctx.lineTo(13, 4)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

// 병사 하나 (위에서 본 둥근 철모 궁수). 미리 그려 두고 찍는다
const sprites = new Map()
function sprite(kind) {
  const key = `${kind}|${dpr}|${LOOK === DARK}`
  if (sprites.has(key)) return sprites.get(key)
  const S = 3 * dpr
  const cv = document.createElement('canvas')
  cv.width = 30 * S
  cv.height = 34 * S
  const c = cv.getContext('2d')
  c.setTransform(S, 0, 0, S, 15 * S, 18 * S)
  const body = kind === 'enemy' ? LOOK.enemy : LOOK.soldier
  const dark = kind === 'enemy' ? LOOK.enemyDark : LOOK.soldierDark
  const helmet = kind === 'enemy' ? LOOK.enemyHelmet : LOOK.helmet
  c.fillStyle = 'rgba(0,0,0,0.25)'
  c.beginPath()
  c.ellipse(0, 12, 11, 4, 0, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = dark
  c.beginPath()
  c.ellipse(0, 4, 11, 9, 0, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = body
  c.beginPath()
  c.ellipse(0, 3, 10, 8, 0, 0, Math.PI * 2)
  c.fill()
  // 활 (우리 편만)
  if (kind !== 'enemy') {
    c.strokeStyle = '#8a5a2b'
    c.lineWidth = 1.8
    c.beginPath()
    c.arc(7, -2, 7, -Math.PI * 0.55, Math.PI * 0.15)
    c.stroke()
  } else {
    c.fillStyle = '#e9dcc0'
    c.beginPath()
    c.arc(-8, 2, 4.5, 0, Math.PI * 2)
    c.fill()
  }
  c.fillStyle = LOOK.face
  c.beginPath()
  c.arc(0, -3, 6, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = helmet
  c.beginPath()
  c.arc(0, -5, 7, Math.PI, 0)
  c.closePath()
  c.fill()
  c.fillStyle = 'rgba(255,255,255,0.35)'
  c.beginPath()
  c.arc(-2, -8, 2, 0, Math.PI * 2)
  c.fill()
  sprites.set(key, cv)
  return cv
}
function drawSoldier(x, y, sc = 1, kind = 'ours') {
  const cv = sprite(kind)
  ctx.drawImage(cv, x - 15 * sc, y - 18 * sc, 30 * sc, 34 * sc)
}

// 해바라기 씨 모양으로 촘촘히 모인 자리
const GOLD = Math.PI * (3 - Math.sqrt(5))
function armySpot(i, gap = 9) {
  const r = gap * Math.sqrt(i + 0.5)
  const a = i * GOLD
  return { x: Math.cos(a) * r * 1.15, y: Math.sin(a) * r * 0.75 }
}
const MAX_SHOWN = 160
function drawArmy(now) {
  const n = Math.round(run.n)
  const shown = Math.min(n, MAX_SHOWN)
  const sc = n > 100 ? 0.62 : n > 40 ? 0.72 : 0.85
  const gap = 10 * sc + 2
  const spots = []
  for (let i = 0; i < shown; i++) spots.push(armySpot(i, gap))
  spots.sort((a, b) => a.y - b.y)
  const bob = mode === 'play' ? Math.sin(now / 90) * 1.2 : 0
  for (const [i, s] of spots.entries()) drawSoldier(run.x + s.x, ARMY_Y + s.y + (i % 2 ? bob : -bob), sc)
  const top = ARMY_Y - Math.sqrt(shown) * gap * 0.75 - 24
  label(fmt(n), run.x, top, { size: 26, color: LOOK.cream, bg: 'rgba(42,95,140,0.92)', pad: 10 })
  if (run.power > 1.001) label(`화력 ×${run.power.toFixed(2).replace(/0$/, '')}`, run.x, top - 28, { size: 13, color: LOOK.gold, bg: 'rgba(30,20,14,0.78)', pad: 6 })
}
function drawHorde(it) {
  const y = sy(it.d)
  if (y < -120 || y > H + 60) return
  const e = Math.round(it.e)
  const shown = Math.min(e, 110)
  const cols = 11
  const gx = (ROAD_R - ROAD_L - 30) / (cols - 1)
  for (let i = shown - 1; i >= 0; i--) {
    const row = Math.floor(i / cols)
    const col = i % cols
    const x = ROAD_L + 15 + col * gx + (row % 2 ? gx / 2 : 0) * (col < cols - 1 ? 1 : 0)
    drawSoldier(x, y - row * 14, 0.72, 'enemy')
  }
  const rows = Math.ceil(shown / cols)
  label(fmt(e), MID, y - rows * 14 - 18, { size: 26, color: LOOK.cream, bg: 'rgba(143,47,38,0.92)', pad: 10 })
}
function drawBoss(it, now) {
  const y = sy(it.d)
  if (y < -200 || y > H + 80) return
  const total = it.escort + it.hp
  // 호위병
  const shown = Math.min(Math.round(it.escort), 66)
  const cols = 11
  const gx = (ROAD_R - ROAD_L - 30) / (cols - 1)
  // 대장 (뒤)
  const by = y - 40 - Math.ceil(shown / cols) * 12
  const wob = Math.sin(now / 300) * 2
  ctx.save()
  ctx.translate(MID, by + wob)
  ctx.fillStyle = 'rgba(0,0,0,0.3)'
  ctx.beginPath()
  ctx.ellipse(0, 46, 52, 12, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = LOOK.bossDark
  ctx.beginPath()
  ctx.arc(-48, 10, 16, 0, Math.PI * 2)
  ctx.arc(48, 10, 16, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = LOOK.boss
  ctx.beginPath()
  ctx.ellipse(0, 10, 46, 40, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = LOOK.face
  ctx.beginPath()
  ctx.arc(0, -22, 22, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = LOOK.bossDark
  ctx.beginPath()
  ctx.arc(0, -28, 24, Math.PI, 0)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = LOOK.gold
  ctx.beginPath()
  ctx.moveTo(-14, -50)
  ctx.lineTo(-8, -62)
  ctx.lineTo(0, -52)
  ctx.lineTo(8, -62)
  ctx.lineTo(14, -50)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = LOOK.ink
  ctx.beginPath()
  ctx.arc(-8, -20, 3, 0, Math.PI * 2)
  ctx.arc(8, -20, 3, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = LOOK.ink
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(-14, -28)
  ctx.lineTo(-4, -25)
  ctx.moveTo(14, -28)
  ctx.lineTo(4, -25)
  ctx.stroke()
  ctx.restore()
  // 체력 막대
  const maxHp = it.maxHp ?? (it.maxHp = it.hp)
  ctx.fillStyle = 'rgba(30,20,14,0.75)'
  rr(MID - 60, by - 86, 120, 12, 6)
  ctx.fill()
  ctx.fillStyle = LOOK.minus
  rr(MID - 60, by - 86, 120 * Math.max(0, it.hp / maxHp), 12, 6)
  ctx.fill()
  label(`대장 ${fmt(total)}`, MID, by - 104, { size: 22, color: LOOK.cream, bg: 'rgba(78,47,94,0.92)', pad: 10 })
  for (let i = shown - 1; i >= 0; i--) {
    const row = Math.floor(i / cols)
    const col = i % cols
    drawSoldier(ROAD_L + 15 + col * gx, y - row * 12, 0.7, 'enemy')
  }
}

function drawArrows(now) {
  ctx.strokeStyle = LOOK.arrow
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  arrows = arrows.filter((a) => now - a.born < 260)
  for (const a of arrows) {
    const t = (now - a.born) / 260
    const ty = Math.max(-20, sy(a.d))
    const x = a.x0 + (a.tx - a.x0) * t
    const y = a.y0 + (ty - a.y0) * t
    const dx = (a.tx - a.x0) / 260 * 40
    const dy = (ty - a.y0) / 260 * 40
    const len = Math.hypot(dx, dy) || 1
    ctx.beginPath()
    ctx.moveTo(x - (dx / len) * 12, y - (dy / len) * 12)
    ctx.lineTo(x, y)
    ctx.stroke()
  }
}

function drawFx(now) {
  fx = fx.filter((f) => now - f.born < f.life)
  for (const f of fx) {
    const t = (now - f.born) / f.life
    ctx.globalAlpha = 1 - t * t
    label(f.text, f.x, f.y - t * 40, { size: f.size, color: f.color, bg: null })
  }
  ctx.globalAlpha = 1
  const dt = 1 / 60
  sparks = sparks.filter((s) => now - s.born < s.life)
  for (const s of sparks) {
    s.x += s.vx * dt
    s.y += s.vy * dt
    s.vy += 300 * dt
    ctx.globalAlpha = 1 - (now - s.born) / s.life
    ctx.fillStyle = s.color
    ctx.fillRect(s.x - 2, s.y - 2, 4, 4)
  }
  ctx.globalAlpha = 1
}

function drawOverlay(now) {
  if (mode === 'ready' || mode === 'end') {
    ctx.fillStyle = LOOK.shade
    ctx.fillRect(0, 0, W, H)
    ctx.textAlign = 'center'
    if (mode === 'ready') {
      label('봄날 숫자 행진', W / 2, H / 2 - 90, { size: 30, bg: null })
      label('v14 시험판', W / 2, H / 2 - 56, { size: 16, color: LOOK.soft, bg: null })
      label('병사를 불려 적 군단을 밀어붙이세요', W / 2, H / 2 - 10, { size: 16, color: LOOK.cream, bg: null })
      label('누르면 시작 · 90초', W / 2, H / 2 + 50, { size: 22, color: LOOK.ink, bg: LOOK.gold, pad: 18 })
      if (best) label(`최고 ${fmt(best)}점`, W / 2, H / 2 + 100, { size: 15, color: LOOK.soft, bg: null })
    } else {
      label('90초 끝!', W / 2, H / 2 - 90, { size: 30, bg: null })
      label(`${fmt(score)}점`, W / 2, H / 2 - 40, { size: 40, color: LOOK.gold, bg: null })
      label(`${level}단계까지 · 최고 ${fmt(best)}점`, W / 2, H / 2 + 4, { size: 16, color: LOOK.soft, bg: null })
      label('누르면 다시', W / 2, H / 2 + 60, { size: 22, color: LOOK.ink, bg: LOOK.gold, pad: 18 })
    }
  } else if (banner && now < banner.until) {
    const t = 1 - (banner.until - now) / 1400
    ctx.globalAlpha = Math.min(1, (banner.until - now) / 300)
    label(banner.text, W / 2, H * 0.32 - Math.max(0, 0.2 - t) * 60, { size: 34, color: banner.color, bg: 'rgba(30,20,14,0.6)', pad: 16 })
    if (banner.sub) label(banner.sub, W / 2, H * 0.32 + 38, { size: 15, color: LOOK.cream, bg: 'rgba(30,20,14,0.6)', pad: 10 })
    ctx.globalAlpha = 1
  }
}

function draw(now) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  if (shake > 0.2 && !calm()) {
    ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake)
    shake *= 0.88
  } else shake = 0
  drawGround()
  const aimed = run.target
  // 먼 것(위)부터
  const list = run.items.filter((it) => sy(it.d) < H + 80 && sy(it.d) > -400).sort((a, b) => b.d - a.d)
  for (const it of list) {
    if (it.type === 'fork') {
      for (const s of ['left', 'right']) {
        const o = it[s]
        if (o.kind === 'rail') drawRail(o, s, it.d)
        else if (sy(it.d) < ARMY_Y - 6) drawGate(o, s, sy(it.d), aimed === it && sideOf(run.x) === s)
      }
    } else if (it.type === 'barrel' && !it.done) drawBarrel(it)
    else if (it.type === 'horde' && !it.done) drawHorde(it)
    else if (it.type === 'boss' && !it.done) drawBoss(it, now)
  }
  if (mode !== 'ready') drawArmy(now)
  drawArrows(now)
  drawFx(now)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  drawOverlay(now)
}

draw(performance.now())
requestAnimationFrame(tick)
