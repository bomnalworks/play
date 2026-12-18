// 봄날 숫자 행진 - 그림·소리·손가락 (규칙은 logic.js)
//
// 메인 모드는 90초: 1단계부터 전체 90초 카운트다운(js/ninety.js) 안에 단계를 이어 가고,
// 점수(부분 진행 포함)로 90초 리그 순위를 겨룬다. 연습 모드는 시간 없이 단계를 이어 가며 순위는 매기지 않는다.
// 연습 단계와 최고 기록, 모드는 이 브라우저(localStorage)에만 남는다.
import { track, store } from '../../js/browser.js'
import { createSound, bindSoundButton, FANFARE, GO, TIME_UP } from '../../js/sound.js'
import { celebrate, calm } from '../../js/celebrate.js'
import { createShare } from '../../js/share.js'
import { createHall } from '../../js/scores.js'
import { createShell } from '../../js/shell.js'
import { createNinety, startNinety, pauseNinety, remainingMs, mountNinetyBar } from '../../js/ninety.js'
import { makeT, num } from '../../js/lang.js'
import * as dicts from './strings.js?v=16'
import {
  W, H, ROAD_L, ROAD_R, MID, ARMY_Y, BOARD_GAP, MAX_LEVEL, SCORE90,
  createRun, step, dps, sideOf, score90,
} from './logic.js?v=16'

// 화면 구석에 보이는 판 번호. 고칠 때마다 올리고, index.html 과 import 의 ?v= 도 같이 바꾼다 (캐시를 깨려고)
export const VERSION = 16

// 연습 모드만 단계를 이어 간다. 90초 모드는 늘 1단계부터 새로 시작한다
const SAVE_KEY = 'bomnal-march-save-v1'
const BEST_KEY = 'bomnal-march-best-v1'
const BEST90_KEY = 'bomnal-march-best90-v1' // 90초 최고 점수 (이 브라우저)
const MODE_KEY = 'bomnal-march-mode-v1'
const SOUND_KEY = 'bomnal-march-sound-v1'
const END_MS = 1400 // 90초가 끝나고 이만큼 지나면 눌러서 새 판
const STAGE_MS = 1300 // 90초: 통과·전멸 뒤 이만큼 있다가 다음으로
const RESULT_MS = 700 // 연습: 통과·전멸 뒤 이만큼 지나야 눌러서 넘어간다
const DRAG = 1.3 // 손가락을 옮긴 거리보다 부대가 조금 더 움직인다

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
const isDark = () => document.documentElement.classList.contains('dark')
let LOOK = isDark() ? DARK : LIGHT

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

const t = makeT(dicts)
const $ = (sel) => document.querySelector(sel)
const canvas = $('#board')
let ctx = canvas.getContext('2d')
const confetti = $('#confetti')
const levelBox = $('#level')
const countBox = $('#count')
const statusBox = $('#status')
const againBtn = $('#again')
const soundBtn = $('#sound')
const askBox = $('#ask')
const askContinue = $('#ask-continue')
const askRestart = $('#ask-restart')
const modeBtns = { '90s': $('#mode-90'), practice: $('#mode-practice') }
const ninetyBox = $('#ninety')
const ninetyBar = mountNinetyBar(ninetyBox)
const sound = createSound(SOUND_KEY, TUNES)
bindSoundButton(soundBtn, sound)
const share = createShare({ wrap: canvas.parentElement, game: t('봄날 숫자 행진'), path: '/games/march/' })
// 명예의 전당: 90초 리그('90s' 판)만 쓴다. 연습은 순위 제외, 여유모드(+35% 시간)도 글로벌 순위 제외 (scores.js)
const hall = createHall('march')

let dpr = 1
function fitCanvas() {
  dpr = Math.min(2.5, window.devicePixelRatio || 1)
  canvas.width = Math.round(W * dpr)
  canvas.height = Math.round(H * dpr)
}
fitCanvas()
window.matchMedia?.('(resolution: 1dppx)')?.addEventListener?.('change', fitCanvas)

// ─── 판 상태 ───
// phase: ready (눌러서 출발) | play | stage (90초: 통과·전멸 뒤 잠깐) | result (연습: 통과·전멸, 눌러서 넘어감) | end (90초 끝)
let mode = store.read(MODE_KEY, '90s') === 'practice' ? 'practice' : '90s'
let phase = 'ready'
let level = 1
let run = createRun(1)
let wantX = MID
let ninety = createNinety()
let run90 = null // { banked, easy, extended, finished }
let finalScore = 0
let phaseAt = 0 // 지금 phase 에 들어온 시각
let banner = null // { text, sub, color, until }
let fx = [] // 떠오르는 글자
let sparks = []
let arrows = []
let arrowCarry = 0
let shake = 0
let lastNow = 0
let meleeAt = 0
let meleeLost = 0
let trial = false // 저장된 단계보다 낮은 단계 링크로 왔으면 그 단계를 넘을 때까지 저장하지 않는다

const is90 = () => mode === '90s'
const say = (text) => (statusBox.textContent = text)
const fmt = (n) => num(Math.max(0, Math.round(n)))
const powerText = (p) => p.toFixed(2).replace(/0$/, '')
// 방문 통계 이벤트 - 90초 모드는 이름에 90 을 넣는다 (march_90_start / march_start …)
const logEvent = (name) => track(is90() ? `march_90_${name}` : `march_${name}`)

const shell = createShell({
  gameId: 'march',
  onAccessibilityChange: (state) => {
    // 도중에 여유모드를 켜면 남은 시간을 늘려 주되 그 판은 순위에서 뺀다.
    // 켰다 끄는 것으로 늘어난 시간을 순위 기록으로 만들 수는 없다 (run90.easy 가 남는다)
    if (!state.easyMode || !is90() || phase === 'ready' || !run90 || run90.finished || run90.extended) return
    ninety.durationMs = Math.round(ninety.durationMs * 1.35)
    run90.easy = true
    run90.extended = true
  },
})

const savedLevelOf = () => {
  const v = store.read(SAVE_KEY, null)?.level
  return Number.isInteger(v) && v >= 1 && v <= MAX_LEVEL ? v : 1
}
// 주소에 ?level=20 처럼 붙이면 연습 모드로 그 단계부터 새로 시작한다. 한 번 쓰면 주소에서 level 만 지운다
const params = new URLSearchParams(location.search)
const asked = Number(params.get('level'))
const jumped = Number.isInteger(asked) && asked >= 1 && asked <= MAX_LEVEL
if (params.has('level')) {
  params.delete('level')
  const rest = params.toString()
  history.replaceState(null, '', location.pathname + (rest ? `?${rest}` : '') + location.hash)
}
if (jumped) {
  mode = 'practice'
  trial = savedLevelOf() > asked
}

// 지금 점수: 도달 단계·길 진행·병사 수에 쌓인 보너스·벌점을 더한다 (부분 진행 포함)
const score90Now = () =>
  run90
    ? score90({
        level,
        progress: phase === 'play' && run.length > 0 ? run.dist / run.length : 0,
        soldiers: phase === 'play' || phase === 'end' ? run.n : 0,
        banked: run90.banked,
      })
    : 0

function setPhase(next, now = performance.now()) {
  phase = next
  phaseAt = now
}

// 새 단계 판을 깐다 (아직 걷지 않는다)
function load(L) {
  level = L
  run = createRun(L)
  wantX = MID
  arrows = []
  arrowCarry = 0
  meleeLost = 0
  share.hide()
  showBar()
}

// 90초 한 판을 새로 연다 (아직 시작 전 - 눌러야 시계가 간다)
function newRun90() {
  run90 = { banked: 0, easy: false, extended: false, finished: false }
  ninety = createNinety()
  finalScore = 0
  fx = []
  sparks = []
  banner = null
  load(1)
  setPhase('ready')
  showMode()
  say(t('90초 게임. 화면을 누르면 시작'))
}

function newPractice(L) {
  run90 = null
  fx = []
  sparks = []
  banner = null
  load(L)
  setPhase('ready')
  showMode()
}

// 눌러서 출발
function begin(now) {
  if (is90()) {
    if (!run90 || run90.finished) newRun90()
    // 여유모드면 +35% 시간으로 시작하고, 그 판은 글로벌 순위에서 뺀다 (scores.js 정책)
    run90.easy = shell.isEasy()
    run90.extended = run90.easy
    ninety = createNinety(run90.easy ? Math.round(90000 * 1.35) : 90000)
    startNinety(ninety, now)
  }
  setPhase('play', now)
  banner = { text: t('{n}단계', { n: level }), sub: level === 1 ? t('병사를 불려 적을 0으로 만드세요') : '', color: LOOK.cream, until: now + 1400 }
  sound.play('go')
  logEvent('start')
  say(
    is90()
      ? t('시작! {s}초 동안 단계를 이어 가며 점수를 모으세요', { s: Math.round(ninety.durationMs / 1000) })
      : t('출발! 손가락을 좌우로 끌어 길을 고르세요'),
  )
}

// 90초: 통과·전멸 뒤 다음 판 (시계는 계속 간다, 출발을 다시 누르지 않는다)
function nextStage(now, L) {
  load(L)
  setPhase('play', now)
  banner = { text: t('{n}단계', { n: L }), sub: '', color: LOOK.cream, until: now + 1100 }
  say(t('{n}단계', { n: L }))
}

function win(now) {
  logEvent('clear')
  sound.play('win')
  if (is90()) {
    if (run90 && !run90.finished) run90.banked += SCORE90.castle
    banner = { text: t('{n}단계 통과! +{bonus}점', { n: level, bonus: fmt(SCORE90.castle) }), sub: t('병사 {n} 남음', { n: fmt(run.n) }), color: LOOK.gold, until: now + STAGE_MS }
    say(t('{n}단계 통과! 다음 단계로 갑니다', { n: level }))
    setPhase('stage', now)
    run.next = level + 1
    return
  }
  // 연습: 순위 제외. 최고 단계만 남긴다
  const best = store.read(BEST_KEY, 0)
  if (!(best >= level)) store.write(BEST_KEY, level)
  if (!calm()) celebrate(confetti, { duration: 1400 })
  save(level + 1)
  setPhase('result', now)
  run.next = level + 1
  say(t('{n}단계 통과! 병사 {left}명 남았어요. 화면을 누르면 다음 단계', { n: level, left: fmt(run.n) }))
}

const WHY = {
  boss: '대장을 0으로 못 만들었어요',
  horde: '적 군단에 밀렸어요',
}
const whyText = () => t(WHY[run.why] ?? '병사가 다 사라졌어요')
function lose(now) {
  logEvent('over')
  sound.play('over')
  shake = 10
  if (sound.on) navigator.vibrate?.([60, 40, 60])
  run.next = level
  if (is90()) {
    if (run90 && !run90.finished) run90.banked -= SCORE90.wipe
    banner = { text: whyText(), sub: t('전멸 −{n}점 · 같은 단계를 처음부터', { n: SCORE90.wipe }), color: LOOK.bad, until: now + STAGE_MS }
    say(`${whyText()}. ${t('전멸 −{n}점, 같은 단계를 처음부터 다시 갑니다', { n: SCORE90.wipe })}`)
    setPhase('stage', now)
    return
  }
  setPhase('result', now)
  say(`${whyText()}. ${t('화면을 누르면 이 단계를 처음부터')}`)
}

// 90초가 끝났다. 부분 진행까지 점수로 세고 90초 리그에 올린다 (여유모드는 글로벌 제외)
function finish90(now) {
  if (!run90 || run90.finished) return
  finalScore = score90Now()
  run90.finished = true
  pauseNinety(ninety, now)
  setPhase('end', now)
  banner = null
  logEvent('finish')
  sound.play('over')
  if (sound.on) navigator.vibrate?.([60, 40, 60])
  if (finalScore > 0 && !calm()) celebrate(confetti, { duration: 900 })
  const best = store.read(BEST90_KEY, 0)
  if (finalScore > best) store.write(BEST90_KEY, finalScore)
  say(t('90초 끝! {score}점, {n}단계까지 갔어요. 화면을 누르면 한 번 더', { score: fmt(finalScore), n: level }))
  if (run90.easy && !shell.isEasy()) {
    // 여유모드로 늘어난 시간으로 낸 점수라 글로벌 순위에는 올리지 않고 내 기록에만 남긴다
    shell.saveLocalRank('90s', { score: finalScore, display: t('{n}점', { n: fmt(finalScore) }), label: t('여유모드') })
  } else hall.offer('90s', finalScore)
}

// 연습: 다음에 올 단계를 저장한다. 90초 모드는 저장하지 않는다 (늘 1단계부터)
function save(L) {
  if (is90()) return
  const next = Math.min(MAX_LEVEL, L)
  if (trial) {
    if (next <= savedLevelOf()) return
    trial = false
  }
  store.write(SAVE_KEY, { level: next })
}

// 누르기(엔터)로 넘어가기. 처리했으면 true
function proceed(now) {
  if (asking()) return true
  if (phase === 'ready') {
    begin(now)
    return false // 출발하는 손가락으로 바로 끌 수 있게
  }
  if (phase === 'end') {
    if (now - phaseAt > END_MS) newRun90()
    return true
  }
  if (phase === 'result') {
    if (now - phaseAt > RESULT_MS) {
      newPractice(run.next)
      begin(now)
    }
    return true
  }
  return false
}

function setMode(next) {
  if (next === mode) return
  mode = next
  store.write(MODE_KEY, mode)
  trial = false
  askBox.hidden = true
  hall.show('90s')
  if (is90()) return newRun90()
  newPractice(savedLevelOf())
  if (!askResume()) sayLevel()
}

function showMode() {
  for (const [m, btn] of Object.entries(modeBtns)) btn.setAttribute('aria-pressed', String(m === mode))
  ninetyBox.hidden = !is90()
}

const sayLevel = () => say(`${t('{n}단계', { n: level })}. ${t('화면을 누르면 출발')}`)

function showBar() {
  levelBox.textContent = t('{n}단계', { n: level })
  countBox.textContent = run.power > 1.001 ? t('병사 {n} · 화력 ×{p}', { n: fmt(run.n), p: powerText(run.power) }) : t('병사 {n}', { n: fmt(run.n) })
}

/* ---------- 다시 왔을 때: 지난번 단계부터 이어서 할지 묻기 (연습) ---------- */

const asking = () => !askBox.hidden
function askResume() {
  if (is90() || level <= 1) return false
  const best = store.read(BEST_KEY, 0)
  $('#ask-title').textContent = t('지난번 {n}단계까지 했어요', { n: level })
  $('#ask-best').textContent = best ? t('지금까지 최고 {n}단계 통과', { n: best }) : ''
  askContinue.textContent = t('{n}단계부터 이어서', { n: level })
  askBox.hidden = false
  askContinue.focus({ preventScroll: true })
  say(t('지난번 {n}단계까지 했어요. 이어서 할지, 1단계부터 다시 할지 고르세요', { n: level }))
  return true
}
function closeAsk() {
  askBox.hidden = true
  canvas.focus({ preventScroll: true })
}
askContinue.addEventListener('click', () => {
  closeAsk()
  sayLevel()
})
askRestart.addEventListener('click', () => {
  closeAsk()
  trial = false
  newPractice(1)
  say(t('1단계부터 다시 합니다'))
})

/* ---------- 손가락·자판 ---------- */

let drag = null
const toX = (clientX) => {
  const r = canvas.getBoundingClientRect()
  return ((clientX - r.left) / r.width) * W
}
const clampX = (x) => Math.max(ROAD_L + 46, Math.min(ROAD_R - 46, x))
canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return
  e.preventDefault()
  canvas.focus({ preventScroll: true })
  if (proceed(performance.now())) return
  try {
    canvas.setPointerCapture(e.pointerId) // 손가락이 판 밖으로 나가도 계속 받는다
  } catch {}
  drag = { id: e.pointerId, from: toX(e.clientX), x0: wantX }
})
canvas.addEventListener('pointermove', (e) => {
  if (!drag || drag.id !== e.pointerId) return
  wantX = clampX(drag.x0 + (toX(e.clientX) - drag.from) * DRAG)
})
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  canvas.addEventListener(type, (e) => {
    if (drag && e.pointerId === drag.id) drag = null
  })
}
const keys = new Set()
const KEY_DIR = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || asking()) return
  const onControl = e.target instanceof Element && e.target.closest('button, a, input, select, textarea')
  if (e.code === 'KeyM' && !e.repeat && !onControl) return soundBtn.click()
  if (KEY_DIR[e.code] && !onControl) {
    e.preventDefault()
    keys.add(e.code)
    if (phase === 'ready') begin(performance.now())
    return
  }
  if ((e.code === 'Enter' || e.code === 'Space') && !onControl) {
    e.preventDefault()
    proceed(performance.now())
  }
})
window.addEventListener('keyup', (e) => keys.delete(e.code))
window.addEventListener('blur', () => keys.clear())

againBtn.addEventListener('click', () => {
  if (asking()) return
  if (is90()) newRun90()
  else {
    newPractice(level)
    say(t('{n}단계 처음부터. 화면을 누르면 출발', { n: level }))
  }
  canvas.focus({ preventScroll: true })
})
modeBtns['90s'].addEventListener('click', () => setMode('90s'))
modeBtns.practice.addEventListener('click', () => setMode('practice'))
document.addEventListener('visibilitychange', () => {
  lastNow = 0
  if (!is90() || !run90 || run90.finished || phase === 'ready') return
  if (document.hidden) pauseNinety(ninety, performance.now())
  else startNinety(ninety, performance.now())
})
new MutationObserver(() => {
  LOOK = isDark() ? DARK : LIGHT
}).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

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
function react(ev) {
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
    float(laneX(ev.side), sy(ev.it.d) - 30, t('뒤집혔다!'), LOOK.gold, 20)
    burst(laneX(ev.side), sy(ev.it.d), LOOK.gold, 14)
    sound.play('flip')
  } else if (ev.kind === 'reward') {
    float(barrelX(ev.it.side), sy(ev.it.d) - 20, t('병사 +{n}', { n: fmt(ev.n) }), LOOK.good, 24)
    burst(barrelX(ev.it.side), sy(ev.it.d), LOOK.barrelTop, 20)
    sound.play('reward')
  } else if (ev.kind === 'power') {
    float(barrelX('left') + 30, sy(ev.it.d) - 20, t('화력 ×{p}', { p: powerText(ev.power) }), LOOK.gold, 24)
    burst(barrelX('left'), sy(ev.it.d), LOOK.gold, 22)
    sound.play('flip')
  } else if (ev.kind === 'wiped') {
    if (is90() && run90 && !run90.finished) run90.banked += SCORE90.horde
    float(MID, sy(ev.it.d) - 20, is90() ? t('적 군단 0! +{n}점', { n: SCORE90.horde }) : t('적 군단 0!'), LOOK.gold, 24)
    burst(MID, sy(ev.it.d), LOOK.enemy, 24)
    sound.play('up')
  } else if (ev.kind === 'fight') {
    float(MID, ARMY_Y - 90, ev.it.type === 'boss' ? t('대장과 맞붙었다!') : t('맞붙었다!'), LOOK.bad, 24)
    burst(run.x, ARMY_Y - 30, LOOK.enemy, 26)
    shake = 10
    sound.play('clash')
  } else if (ev.kind === 'bossdown') {
    float(MID, ARMY_Y - 90, t('대장 0!'), LOOK.gold, 30)
    burst(MID, ARMY_Y - 60, LOOK.boss, 40)
    shake = 14
  }
}

// ─── 한 프레임 ───
function tick(now) {
  let dt = Math.min(0.05, Math.max(0, (now - (lastNow || now)) / 1000))
  lastNow = now
  if (shell.isEasy()) dt *= 0.8 // 여유모드는 조금 느리게
  const dir = (keys.has('ArrowLeft') || keys.has('KeyA') ? -1 : 0) + (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0)
  if (dir) wantX = clampX(wantX + dir * 420 * dt)

  if (phase === 'play') {
    const before = run.n
    // 부대는 손가락을 빠르게 따라간다 (순간이동은 아니게)
    const x = run.x + Math.max(-900 * dt, Math.min(900 * dt, wantX - run.x))
    step(run, dt, x)
    for (const ev of run.events) react(ev)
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
    if (run.over === 'win') win(now)
    else if (run.over === 'lose') lose(now)
  } else if (phase === 'stage' && now - phaseAt >= STAGE_MS && run90 && !run90.finished) {
    nextStage(now, run.next)
  }
  if (is90() && run90 && !run90.finished && phase !== 'ready' && remainingMs(ninety, now) <= 0) finish90(now)

  showBar()
  if (is90()) ninetyBar.update(ninety, now, t('{n}점', { n: fmt(run90?.finished ? finalScore : score90Now()) }))
  if (!share.shown) {
    if (phase === 'end' && now - phaseAt > END_MS)
      share.show({ mode, headline: t('{n}점', { n: fmt(finalScore) }), detail: t('90초 끝 · {n}단계까지', { n: level }), shot })
    else if (phase === 'result' && run.over === 'win' && now - phaseAt > RESULT_MS)
      share.show({ mode, headline: t('{n}단계 통과', { n: level }), detail: t('병사 {n}명 남기고', { n: fmt(run.n) }), shot })
  }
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
    // 무기 통: 금빛 활 표시 + 화력 꼬리표
    label(t('화력+{p}%', { p: Math.round(it.pow * 100) }), x + 8, y - 40, { size: 12, color: LOOK.gold, bg: 'rgba(30,20,14,0.85)', pad: 5 })
  } else {
    // 병사 통: 파란 +꼬리표
    label(`+${it.reward}`, x, y - 40, { size: 15, color: LOOK.cream, bg: 'rgba(42,95,140,0.95)', pad: 8 })
  }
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
  const bob = phase === 'play' ? Math.sin(now / 90) * 1.2 : 0
  for (const [i, s] of spots.entries()) drawSoldier(run.x + s.x, ARMY_Y + s.y + (i % 2 ? bob : -bob), sc)
  const top = ARMY_Y - Math.sqrt(shown) * gap * 0.75 - 24
  label(fmt(n), run.x, top, { size: 26, color: LOOK.cream, bg: 'rgba(42,95,140,0.92)', pad: 10 })
  if (run.power > 1.001) label(t('화력 ×{p}', { p: powerText(run.power) }), run.x, top - 28, { size: 13, color: LOOK.gold, bg: 'rgba(30,20,14,0.78)', pad: 6 })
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
  label(t('대장 {n}', { n: fmt(total) }), MID, by - 104, { size: 22, color: LOOK.cream, bg: 'rgba(78,47,94,0.92)', pad: 10 })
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


// 판 전체를 덮는 안내 (출발 전·결과·90초 끝)
function cover(alpha, title, lines, action) {
  ctx.globalAlpha = alpha
  ctx.fillStyle = LOOK.shade
  ctx.fillRect(0, 0, W, H)
  const top = H / 2 - 60 - lines.length * 12
  label(title, W / 2, top, { size: 32, bg: null })
  lines.forEach((line, k) => label(line, W / 2, top + 44 + k * 26, { size: 15, color: LOOK.soft, bg: null }))
  if (action) label(action, W / 2, top + 76 + lines.length * 26, { size: 21, color: LOOK.ink, bg: LOOK.gold, pad: 18 })
  ctx.globalAlpha = 1
}

function drawOverlay(now) {
  const since = now - phaseAt
  if (phase === 'ready') {
    if (is90()) {
      const best = store.read(BEST90_KEY, 0)
      const lines = [
        t('1단계부터 · {s}초 동안 단계를 이어 가요', { s: shell.isEasy() ? Math.round(90 * 1.35) : 90 }),
        t('적 군단 +{horde} · 대장 +{castle} · 전멸 −{wipe}', { horde: SCORE90.horde, castle: SCORE90.castle, wipe: SCORE90.wipe }),
        t('좌우로 끌어서 길을 고르세요'),
      ]
      if (best) lines.push(t('내 최고 {n}점', { n: fmt(best) }))
      return cover(1, t('90초 게임'), lines, t('눌러서 출발'))
    }
    const lines = [t('병사를 불려 적을 0으로 만드세요'), t('좌우로 끌어서 길을 고르세요')]
    return cover(0.92, t('{n}단계', { n: level }), lines, t('눌러서 출발'))
  }
  if (phase === 'end') {
    const fade = Math.min(1, Math.max(0, (since - 300) / 250))
    if (fade <= 0) return
    const best = store.read(BEST90_KEY, 0)
    const lines = [
      t('90초 끝 · {n}단계까지', { n: level }),
      best > finalScore ? t('내 최고 {n}점', { n: fmt(best) }) : t('내 최고 기록이에요'),
    ]
    return cover(fade, t('{n}점', { n: fmt(finalScore) }), lines, since > END_MS && t('눌러서 한 번 더'))
  }
  if (phase === 'result') {
    const fade = Math.min(1, Math.max(0, (since - 300) / 250))
    if (fade <= 0) return
    const ready = since > RESULT_MS
    if (run.over === 'win') return cover(fade, t('{n}단계 통과', { n: level }), [t('병사 {n}명 남기고', { n: fmt(run.n) })], ready && t('눌러서 다음 단계 →'))
    return cover(fade, whyText(), [t('같은 길을 처음부터 다시 갑니다')], ready && t('눌러서 다시'))
  }
  if (banner && now < banner.until) {
    const life = banner.until - now
    ctx.globalAlpha = Math.min(1, life / 300)
    label(banner.text, W / 2, H * 0.32, { size: 30, color: banner.color, bg: 'rgba(30,20,14,0.6)', pad: 16 })
    if (banner.sub) label(banner.sub, W / 2, H * 0.32 + 38, { size: 15, color: LOOK.cream, bg: 'rgba(30,20,14,0.6)', pad: 10 })
    ctx.globalAlpha = 1
  }
}

function drawField(now) {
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
  drawArmy(now)
  drawArrows(now)
}

function draw(now) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  if (shake > 0.2 && !calm()) {
    ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake)
    shake *= 0.88
  } else shake = 0
  drawField(now)
  drawFx(now)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  drawOverlay(now)
  // 어느 판이 도는지 알 수 있게 왼쪽 아래 구석에 작게
  ctx.font = '700 10px Pretendard, system-ui, sans-serif'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = LOOK.soft
  ctx.globalAlpha = 0.85
  ctx.fillText(`v${VERSION}`, 6, H - 6)
  ctx.globalAlpha = 1
}

// 공유 카드에 넣을 그림: 이 단계 길의 첫 갈림길 앞 화면 (늘 밝은 색)
function shot() {
  const cv = document.createElement('canvas')
  cv.width = W * 2
  cv.height = H * 2
  const keep = [ctx, LOOK, run, arrows, dpr]
  try {
    ctx = cv.getContext('2d')
    LOOK = LIGHT
    dpr = 2
    run = createRun(level)
    run.n = Math.max(run.n, Math.round(keep[2].n))
    run.dist = Math.max(0, run.items[0].d - 260)
    arrows = []
    ctx.setTransform(2, 0, 0, 2, 0, 0)
    drawField(performance.now())
  } finally {
    ;[ctx, LOOK, run, arrows, dpr] = keep
  }
  return cv
}

hall.show('90s')
if (is90()) newRun90()
else {
  newPractice(jumped ? asked : savedLevelOf())
  if (jumped || !askResume()) sayLevel()
}
requestAnimationFrame(tick)
