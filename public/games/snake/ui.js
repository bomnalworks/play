// 봄날 뱀 게임 - 화면·입력·소리 (규칙은 logic.js)
//
// 메인 모드는 90초: 1단계부터 전체 90초 카운트다운(js/ninety.js) 안에 단계를 이어 가며 점수로 겨룬다.
// 사과 자리는 고정 씨앗이라 전원에게 같고, 통과·충돌 뒤에는 잠깐 쉬고 저절로 다음 판이 출발한다(시계는 계속 간다).
// 오늘의 90초는 날짜 씨앗으로 그날만 모두 같은 판. 기존 보통 모드는 연습(순위 제외)으로 남는다.
// 최고 기록·가장 멀리 간 단계(연습)와 모드·소리 설정은 이 브라우저(localStorage)에만 남는다.
// (명예의 전당에 이니셜을 남길 때만 이니셜·점수·날짜를 순위표 서버에 보낸다 - /js/scores.js, 90초 리그·오늘의 90초만)
import { track, store } from '../../js/browser.js'
import { createSound, bindSoundButton, FANFARE } from '../../js/sound.js'
import { mountAd } from '../../js/ad.js'
import { createHall } from '../../js/scores.js'
import { createNinety, startNinety, pauseNinety, remainingMs, mountNinetyBar } from '../../js/ninety.js'
import { stageTimeScore, splitStageTime, dailyBoard, kstDay } from '../../js/scores-rules.js'
import { formatTime } from '../../js/timer.js'
import { createShare } from '../../js/share.js'
import { createShell } from '../../js/shell.js'
import { celebrate } from '../../js/celebrate.js'
import { makeT, monthDay, num } from '../../js/lang.js'
import * as dicts from './strings.js'
import {
  N, FLOOR, HOLE, LAP, createGame, turn, go, tick, nextStage, retryStage, tickOf, speedOf, hasTrap, holeCells,
  applesLeft, daySeed, isTimedMode, clearBonus90, finalScore90, expire90,
} from './logic.js'

// 최고 기록 - 90초·오늘의 90초는 점수, 연습은 예전 보통 키 그대로 stageTimeScore 값 (지금까지의 기록을 잇는다)
// 오늘의 90초는 { day, best } 로 그날 것만 (예전 오늘의 판 기록과는 단위가 달라 키를 새로 쓴다)
const BEST_KEYS = { '90s': 'bomnal-snake-90-best-v1', daily: 'bomnal-snake-daily90-best-v1', practice: 'bomnal-snake-best-v2' }
const MODES = ['90s', 'daily', 'practice']
// 명예의 전당: 90초 리그와 오늘의 90초(날짜 판)만. 연습에서도 90초 리그를 보여 준다
const boardOf = (m) => (m === 'daily' ? dailyBoard() : '90s')
const timed = () => isTimedMode(mode)
const speedX = () => speedOf(game.stage, mode).toFixed(2) // 화면에 쓰는 빠르기 (×1.25)
const t = makeT(dicts)
function dayLabel() {
  const day = kstDay()
  return monthDay(Number(day.slice(4, 6)), Number(day.slice(6)))
}
const REACH_KEY = 'bomnal-snake-reach-v1' // 연습에서 가장 멀리 간 단계 { practice } - 이어하기 (예전 normal 값도 읽는다)
const MODE_KEY = 'bomnal-snake-mode-v1'
const SOUND_KEY = 'bomnal-snake-sound-v1'
const HOLD_MS = 550 // 부딪히거나 깬 직후 누르고 있던 손 때문에 바로 넘어가지 않게
const CLEAR_HOLD_MS = 650 // 90초: 통과 뒤 다음 단계가 저절로 출발하기까지 (시계는 계속 간다)
const DEAD_HOLD_MS = 950 // 90초: 부딪힌 뒤 같은 단계가 저절로 다시 출발하기까지
const SWIPE_PX = 22 // 이만큼 밀면 방향으로 친다

const CELL = 20
const HUD = 42
const W = N * CELL // 420
const H = HUD + N * CELL // 462

const TUNES = {
  start: [[523, 0.06, 0], [784, 0.08, 70]],
  eat: [[880, 0.05, 0], [1175, 0.06, 45]],
  clear: [[659, 0.1, 0], [784, 0.1, 100], [1047, 0.22, 200]],
  die: [[262, 0.12, 0], [196, 0.2, 100]],
  over: [[220, 0.12, 0], [175, 0.14, 130], [131, 0.3, 270]],
  record: FANFARE,
}

const FONT = 'Pretendard, "Malgun Gothic", sans-serif'
// 봄날웍스 브랜드 3색: 바깥 짙은 초록, 바닥 크림, 사과 테라코타, 몸통 짙은 초록 계열
const COLORS = {
  bg: '#2F4A3C',
  floorA: '#FAF3E3',
  floorB: '#f0e3c8',
  hole: '#16241c',
  holeRim: '#C46A4A',
  body: '#5f8266',
  bodyEdge: '#2F4A3C',
  head: '#2F4A3C',
  eye: '#FAF3E3',
  pupil: '#1d2f26',
  apple: '#C46A4A',
  appleShine: 'rgba(255, 255, 255, 0.4)',
  leaf: '#4a6b57',
  stem: '#514238',
  hud: '#FAF3E3',
  hudSoft: 'rgba(250, 243, 227, 0.72)',
  heart: '#e08a6d',
  heartLost: 'rgba(250, 243, 227, 0.22)',
  gold: '#e8b98a',
  shade: 'rgba(29, 47, 38, 0.72)',
}

const $ = (sel) => document.querySelector(sel)
const canvas = $('#board')
const ctx = canvas.getContext('2d')
const confetti = $('#confetti')
const startBtn = $('#start')
const resumeBtn = $('#resume')
const soundBtn = $('#sound')
const statusBox = $('#status')
const clockBox = $('#clock')
const modeBtns = { '90s': $('#mode-90'), daily: $('#mode-daily'), practice: $('#mode-practice') }
const ninetyBox = $('#ninety')
const ninetyBar = mountNinetyBar(ninetyBox)

const Sound = createSound(SOUND_KEY, TUNES)
const hall = createHall('snake')
const share = createShare({ wrap: canvas.parentElement, game: t('봄날 뱀 게임'), path: '/games/snake/' })

// 예전 보통·전문가 저장은 메인인 90초로 연다
let mode = MODES.includes(store.read(MODE_KEY, '90s')) ? store.read(MODE_KEY, '90s') : '90s'
function readBest() {
  if (mode !== 'daily') return store.read(BEST_KEYS[mode], 0) || 0
  const saved = store.read(BEST_KEYS.daily, null)
  return saved?.day === kstDay() ? saved.best : 0
}
function writeBest(value) {
  store.write(BEST_KEYS[mode], mode === 'daily' ? { day: kstDay(), best: value } : value)
}
let best = readBest()
function bestText(v) {
  if (!v) return t('아직 없음')
  if (timed()) return t('{n}점', { n: num(v) })
  const { stages, ms } = splitStageTime(v)
  return t('{n}단계 · {time}', { n: stages, time: formatTime(ms) })
}
const reachOf = () => {
  const all = store.read(REACH_KEY, {}) ?? {}
  return all.practice ?? all.normal ?? 1
}
function saveReach(stage) {
  if (mode !== 'practice') return
  const all = store.read(REACH_KEY, {}) ?? {}
  if (reachOf() < stage) store.write(REACH_KEY, { ...all, practice: stage })
}
// 방문 통계 이름 - 연습은 snake_start/snake_over, 90초는 snake_90_*, 오늘의 90초는 snake_daily_*
const eventName = (name) => (mode === 'practice' ? `snake_${name}` : mode === '90s' ? `snake_90_${name}` : `snake_daily_${name}`)
const makeGame = (stage) => createGame({ stage, mode, seed: mode === 'daily' ? daySeed(kstDay()) : null })

let game = makeGame(1)
let runMs = 0 // 이 판에서 뱀이 움직인 시간
let started = false // 이 판(게임)에서 한 번이라도 출발했나
let paused = false
let phaseAt = 0 // 깨거나 부딪힌 때
let eatAt = -Infinity // 마지막으로 사과를 먹은 시각 (기쁜 표정) - 콤보는 logic.js 가 센다
let run90 = { easy: false, extended: false, finished: false } // 90초 한 판 상태 (newRun 에서 새로 만든다)
let ninety = createNinety()
let finalScore = 0 // 끝난 판의 최종 점수 (남은 하트 점수 포함)
let shakeMs = 0
const fxParts = [] // 사과 과즙·충돌 파티클
const fxPopups = [] // "✈ 3연속!" 떠오르는 글자

function spawnBurst(x, y, color, count = 10) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2
    const sp = 35 + Math.random() * 110
    fxParts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 1.8 + Math.random() * 2.4, color, life: 1, fade: 2.1 + Math.random() * 0.8 })
  }
}

function addPopup(text, x, y, color = '#e8b98a') {
  fxPopups.push({ text, x, y, color, t0: performance.now(), dur: 900 })
}
let newRecord = false
let runId = 0
let prevBody = clone(game.body) // 한 칸 가기 전 자리 - 칸 사이를 부드럽게 그린다
let acc = 0

const shell = createShell({
  gameId: 'snake',
  onAccessibilityChange: (state) => {
    // 도는 중에 여유모드를 켜면 남은 전체를 35% 늘리고, 그 판은 글로벌 순위에서 뺀다 (arrows·blocks 와 같은 방식)
    if (!state.easyMode || !timed() || !started || run90.finished || run90.extended || game.phase === 'over') return
    ninety.durationMs = Math.round(ninety.durationMs * 1.35)
    run90.easy = true
    run90.extended = true
  },
})

function clone(body) {
  return body.map((p) => ({ x: p.x, y: p.y }))
}

/* ---------- 한 판 ---------- */

function newRun(stage = 1) {
  runId += 1
  share.hide()
  game = makeGame(stage)
  runMs = 0
  started = false
  paused = false
  newRecord = false
  run90 = { easy: false, extended: false, finished: false }
  ninety = createNinety()
  finalScore = 0
  prevBody = clone(game.body)
  acc = 0
  showButtons()
  say()
}

// 뱀이 막 움직이기 시작했을 때
function onGo() {
  const first = !started
  if (first) {
    started = true
    track(eventName('start'))
    if (timed()) {
      // 출발하는 순간 90초 시계 시작 (여유모드면 35% 길게, 대신 글로벌 순위 제외)
      run90.easy = shell.isEasy()
      run90.extended = run90.easy
      ninety = createNinety(run90.easy ? Math.round(90_000 * 1.35) : 90_000)
    }
  }
  if (timed() && !run90.finished && !paused) startNinety(ninety, performance.now())
  acc = 0
  Sound.play('start')
  canvas.focus({ preventScroll: true })
  showButtons()
  say(first && timed()
    ? t('시작! {s}초 동안 사과를 먹어 점수를 모으세요', { s: Math.round(ninety.durationMs / 1000) })
    : t('{n}단계 출발', { n: game.stage }))
}

// 잠깐 멈춤 - 90초 시계도 같이 멈춘다 (멈춘 동안 시간이 줄지 않게)
function setPaused(next) {
  if (paused === next) return
  paused = next
  if (timed() && started && !run90.finished) {
    if (paused) pauseNinety(ninety, performance.now())
    else startNinety(ninety, performance.now())
  }
}

const held = () => performance.now() - phaseAt > HOLD_MS

// 깬 뒤 → 다음 단계, 부딪힌 뒤 → 그 단계 처음부터
function advance() {
  if (game.phase === 'cleared') {
    nextStage(game)
    saveReach(game.stage)
  } else if (game.phase === 'dead') {
    retryStage(game)
  }
  prevBody = clone(game.body)
  showButtons()
}

/** 방향 넣기 (방향키·밀기·방향 단추) */
function steer(dir) {
  if (paused) setPaused(false)
  const p = game.phase
  if (p === 'playing') return void turn(game, dir)
  if ((p === 'cleared' || p === 'dead') && held()) advance()
  if (game.phase === 'ready') {
    if (turn(game, dir)) onGo()
    else if (timed() && started && go(game)) onGo() // 90초는 기다리지 않고 곧장 출발
  }
}

/** 톡 누르기 (화면·스페이스) - 출발, 다음 단계, 다시 */
function tap() {
  if (paused) {
    setPaused(false)
    return
  }
  const p = game.phase
  if (p === 'ready') {
    if (go(game)) onGo()
  } else if ((p === 'cleared' || p === 'dead') && held()) {
    advance()
    if (go(game)) onGo()
  } else if (p === 'over' && held()) {
    newRun(1)
    if (go(game)) onGo()
  }
}

const clearedOf = () => game.stage - 1 // 끝난 단계는 못 깬 단계

function finish() {
  phaseAt = performance.now()
  const cleared = clearedOf()
  const fair = game.fromStage === 1 // 이어하기 판은 중간부터라 기록·순위에서 뺀다 (연습만 해당)
  if (timed()) {
    run90.finished = true
    pauseNinety(ninety, phaseAt)
    finalScore = finalScore90(game)
  }
  const value = timed() ? finalScore : cleared > 0 ? stageTimeScore(cleared, runMs) : 0
  newRecord = fair && value > 0 && value > best
  if (newRecord) {
    best = value
    writeBest(best)
  }
  track(eventName('over'))
  Sound.play(newRecord ? 'record' : 'over')
  showButtons()
  // 카드에 넣을 화면: 끝난 순간의 판 (가운데 글자 없이)
  drawScene(0)
  const shot = document.createElement('canvas')
  shot.width = canvas.width
  shot.height = canvas.height
  shot.getContext('2d').drawImage(canvas, 0, 0)
  const record = {
    mode,
    best: newRecord,
    headline: timed() ? t('{n}점', { n: num(finalScore) }) : t('{n}단계 통과', { n: cleared }),
    detail: [
      timed() ? t('{n}단계 통과', { n: cleared }) : formatTime(runMs),
      t('사과 {n}개', { n: game.eaten }),
      mode === 'daily' && t('오늘의 90초 · {day}', { day: dayLabel() }),
      timed() && run90.easy && t('여유모드'),
    ].filter(Boolean).join(' · '),
    // 오늘의 90초는 모두 같은 판이라 그 점을 찌른다
    taunt: mode === 'daily' ? t(newRecord ? '오늘의 판, 나 여기까지 왔다. 따라와 봐' : '오늘의 판은 모두 같은 판. 나보다 잘할 수 있어?') : undefined,
    shot,
  }
  // 명예의 전당: 90초 리그·오늘의 90초만, 연습은 순위 제외.
  // 여유모드로 늘린 판은 내 기기 기록만 (arrows·blocks 와 같은 방식 - 켜진 채면 hall.offer 가 알아서 뺀다)
  const run = runId
  let offered = Promise.resolve()
  if (timed() && finalScore >= 10) {
    if (run90.easy && !shell.isEasy()) {
      shell.saveLocalRank(boardOf(mode), { score: finalScore, display: t('{n}점', { n: num(finalScore) }), label: t('여유모드') })
    } else {
      offered = hall.offer(boardOf(mode), finalScore)
    }
  }
  offered.then(() => {
    if (run === runId && game.phase === 'over') share.show(record)
  })
  if (timed()) {
    say(newRecord
      ? t('{why} {score}점, 최고 기록입니다', { why: t(game.timeUp ? '90초 끝!' : '하트를 다 썼어요'), score: num(finalScore) })
      : t('{why} {score}점, {n}단계까지 갔어요. 화면을 누르면 한 번 더', { why: t(game.timeUp ? '90초 끝!' : '하트를 다 썼어요'), score: num(finalScore), n: cleared }))
  } else {
    say(newRecord ? t('{n}단계 통과, 최고 기록입니다', { n: cleared }) : t('끝. {n}단계 통과, {time}. 최고 {best}', { n: cleared, time: formatTime(runMs), best: bestText(best) }))
  }
}

const CRASH = { wall: t('벽에 부딪혔어요'), hole: t('구멍에 빠졌어요'), self: t('몸에 부딪혔어요') }
const heartsLeft = () => t('하트 {n}개 남았어요', { n: game.hearts })

function step() {
  prevBody = clone(game.body)
  const r = tick(game, runMs)
  const head = game.body[0]
  const hx = cx(head.x)
  const hy = cy(head.y)
  const now = performance.now()
  if (r === 'eat' || r === 'clear') {
    eatAt = now
    spawnBurst(hx, hy, COLORS.apple, 9)
    spawnBurst(hx, hy, COLORS.gold, 5)
    if (timed() && game.combo >= 2) addPopup(t('✈ {n}연속!', { n: game.combo }), hx, hy - 14, COLORS.gold)
  }
  if (r === 'eat') Sound.play('eat')
  else if (r === 'clear') {
    phaseAt = now
    saveReach(game.stage + 1)
    Sound.play('clear')
    celebrate(confetti, { duration: timed() ? 700 : game.stage % 5 === 0 ? 1800 : 1000 })
    say(timed()
      ? t('{n}단계 통과! +{bonus}점', { n: game.stage, bonus: clearBonus90(game.stage) })
      : t('{n}단계 통과. {time}', { n: game.stage, time: formatTime(runMs) }))
  } else if (r === 'die') {
    phaseAt = now
    shakeMs = 280
    spawnBurst(hx, hy, '#C46A4A', 14)
    Sound.play('die')
    say(`${CRASH[game.crash]}. ${heartsLeft()}`)
  } else if (r === 'over') {
    shakeMs = 340
    spawnBurst(hx, hy, '#C46A4A', 18)
    finish()
  }
  if (game.phase !== 'playing') prevBody = clone(game.body)
}

/* ---------- 입력 ---------- */

const KEYS = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
}
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return // Ctrl+W·Ctrl+S 같은 브라우저 단축키는 게임 몫이 아니다
  if (e.target instanceof Element && e.target.closest('input, textarea, dialog')) return
  const onControl = e.target instanceof Element && e.target.closest('button, a')
  const dir = KEYS[e.code]
  if (dir) {
    e.preventDefault() // 방향키로 페이지가 밀리지 않게
    steer(dir)
    return
  }
  if ((e.code === 'Space' || e.code === 'Enter') && !onControl) {
    e.preventDefault()
    if (!e.repeat) tap()
  }
  if (e.code === 'KeyP' && !e.repeat && game.phase === 'playing') {
    setPaused(!paused)
    say(t(paused ? '잠깐 멈춤' : '계속'))
  }
  if (e.code === 'KeyM' && !e.repeat) soundBtn.click()
})

// 판 위에서 밀기 - 손을 떼지 않고 이어서 밀어도 꺾일 때마다 친다. 밀지 않고 떼면 톡
let swipe = null
canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return
  e.preventDefault()
  try {
    canvas.setPointerCapture(e.pointerId)
  } catch {
    /* 못 잡아도 화면 안에서는 그대로 된다 */
  }
  swipe = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }
})
canvas.addEventListener('pointermove', (e) => {
  if (!swipe || swipe.id !== e.pointerId) return
  const dx = e.clientX - swipe.x
  const dy = e.clientY - swipe.y
  if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_PX) return
  steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up')
  swipe.x = e.clientX
  swipe.y = e.clientY
  swipe.moved = true
})
canvas.addEventListener('pointerup', (e) => {
  if (swipe && swipe.id === e.pointerId && !swipe.moved) tap()
  swipe = null
})
canvas.addEventListener('pointercancel', () => (swipe = null))
canvas.addEventListener('contextmenu', (e) => e.preventDefault())

// 방향 단추 - 누르는 순간 바로 (click 은 손을 뗄 때라 늦다). 자판으로 누르면 click 만 온다
for (const btn of document.querySelectorAll('#pad [data-dir]')) {
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault()
    steer(btn.dataset.dir)
  })
  btn.addEventListener('click', (e) => {
    if (e.detail === 0) steer(btn.dataset.dir)
  })
}

startBtn.addEventListener('click', () => {
  if (!started && game.fromStage === 1 && game.phase === 'ready') {
    if (go(game)) onGo()
    return
  }
  newRun(1)
  if (go(game)) onGo()
})
resumeBtn.addEventListener('click', () => {
  if (mode !== 'practice') return
  newRun(reachOf())
  if (go(game)) onGo()
})
bindSoundButton(soundBtn, Sound)

// 모드를 바꾸면 하던 판은 접고 시작 화면으로
function setMode(next) {
  if (next === mode) return
  mode = next
  store.write(MODE_KEY, mode)
  best = readBest()
  newRun(1)
  showMode()
  hall.show(boardOf(mode))
  say(t({ '90s': '90초 모드. 출발하면 90초 시계가 돕니다', daily: '오늘의 90초. 오늘은 모두 같은 사과 자리입니다', practice: '연습 모드. 순위에 오르지 않아요' }[mode]))
}
modeBtns['90s'].addEventListener('click', () => setMode('90s'))
modeBtns.daily.addEventListener('click', () => setMode('daily'))
modeBtns.practice.addEventListener('click', () => setMode('practice'))

// 다른 탭으로 가면 잠깐 멈춘다 (90초 시계도 같이)
document.addEventListener('visibilitychange', () => {
  if (document.hidden && started && game.phase !== 'over' && game.phase !== 'ready') setPaused(true)
  last = 0
})
window.addEventListener('blur', () => {
  if (started && game.phase !== 'over' && game.phase !== 'ready') setPaused(true)
})

/* ---------- 글자·버튼 ---------- */

function showMode() {
  for (const [m, btn] of Object.entries(modeBtns)) btn.setAttribute('aria-pressed', String(m === mode))
  ninetyBox.hidden = !timed()
  if (timed()) ninetyBar.update(ninety, performance.now(), t('{n}점', { n: num(game.score) }))
  showSpeed()
  showButtons()
}
let shownClock = ''
function showSpeed() {
  const text = t('속도 ×{x}', { x: speedX() })
  if (text === shownClock) return
  shownClock = text
  clockBox.textContent = text
}
function showButtons() {
  const fresh = !started && game.fromStage === 1
  startBtn.textContent = t(game.phase === 'over' ? '다시' : fresh ? '시작' : '처음부터')
  const reach = reachOf()
  // 이어하기는 연습에서만, 판이 돌고 있지 않을 때만 (시작 전·끝난 뒤)
  resumeBtn.hidden = mode !== 'practice' || !(reach > 1 && (game.phase === 'over' || (!started && game.fromStage === 1)))
  resumeBtn.textContent = t('이어하기 ({n}단계)', { n: reach })
}
function say(text = '') {
  if (text) statusBox.textContent = text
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
}

const cx = (x) => x * CELL + CELL / 2
const cy = (y) => HUD + y * CELL + CELL / 2

function drawBoard() {
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (game.grid[y * N + x] !== FLOOR) continue
      ctx.fillStyle = (x + y) % 2 ? COLORS.floorB : COLORS.floorA
      ctx.fillRect(x * CELL, HUD + y * CELL, CELL, CELL)
    }
  }
  if (hasTrap(game.stage)) {
    const cells = holeCells(game.stage)
    const xs = cells.map(([x]) => x)
    const ys = cells.map(([, y]) => y)
    const left = Math.min(...xs) * CELL
    const top = HUD + Math.min(...ys) * CELL
    const size = (Math.max(...xs) - Math.min(...xs) + 1) * CELL
    const mid = size / 2
    const g = ctx.createRadialGradient(left + mid, top + mid, 2, left + mid, top + mid, mid)
    g.addColorStop(0, '#000')
    g.addColorStop(1, COLORS.hole)
    ctx.beginPath()
    ctx.arc(left + mid, top + mid, mid - 1, 0, Math.PI * 2)
    ctx.fillStyle = g
    ctx.fill()
    ctx.lineWidth = 3
    ctx.strokeStyle = COLORS.holeRim
    ctx.stroke()
    // 회전하는 소용돌이 고리
    const rot = performance.now() / 650
    ctx.save()
    ctx.translate(left + mid, top + mid)
    ctx.rotate(rot)
    ctx.strokeStyle = 'rgba(196, 106, 74, 0.4)'
    ctx.lineWidth = 1.6
    for (let k = 0; k < 2; k++) {
      ctx.beginPath()
      ctx.arc(0, 0, mid * (0.42 + k * 0.28), k * Math.PI, k * Math.PI + 1.9)
      ctx.stroke()
    }
    ctx.restore()
  }
}

function drawApple(a, now, isLast) {
  const bob = Math.sin(now / 240 + a.x * 1.7 + a.y) * 0.9
  const x = cx(a.x)
  const y = cy(a.y) + 1 + bob
  if (isLast) {
    // 마지막 사과는 황금빛 펄스로 클리어 직전 긴장감 강조
    const pulse = 10 + Math.sin(now / 180) * 2.6
    ctx.save()
    ctx.strokeStyle = COLORS.gold
    ctx.globalAlpha = 0.55 + Math.sin(now / 180) * 0.25
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(x, y, pulse, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
  }
  ctx.beginPath()
  ctx.arc(x, y, 7.2, 0, Math.PI * 2)
  ctx.fillStyle = COLORS.apple
  ctx.fill()
  ctx.beginPath()
  ctx.arc(x - 2.5, y - 2.5, 2.2, 0, Math.PI * 2)
  ctx.fillStyle = COLORS.appleShine
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(x, y - 6)
  ctx.lineTo(x + 1, y - 10)
  ctx.strokeStyle = COLORS.stem
  ctx.lineWidth = 1.6
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(x + 4, y - 9, 3.6, 1.9, -0.5, 0, Math.PI * 2)
  ctx.fillStyle = COLORS.leaf
  ctx.fill()
}

// 칸 사이를 f(0~1)만큼 지난 자리로 그린다 (꼬리 테이퍼링 + 등무늬 + 표정·혀 애니메이션)
function drawSnake(f, now) {
  const cur = game.body
  const pts = cur.map((p, i) => {
    const q = prevBody[i] ?? p
    return { x: cx(q.x + (p.x - q.x) * f), y: cy(q.y + (p.y - q.y) * f) }
  })
  // 꼬리 쪽으로 자연스럽게 가늘어지는 몸통 마디
  const n = pts.length
  for (let i = n - 1; i >= 0; i--) {
    const tTail = n > 1 ? i / (n - 1) : 0
    const radius = (CELL / 2 - 1) * (1 - tTail * 0.42)
    const p = pts[i]
    ctx.beginPath()
    ctx.arc(p.x, p.y, radius + 1.2, 0, Math.PI * 2)
    ctx.fillStyle = COLORS.bodyEdge
    ctx.fill()
  }
  for (let i = n - 1; i >= 0; i--) {
    const tTail = n > 1 ? i / (n - 1) : 0
    const radius = (CELL / 2 - 2.6) * (1 - tTail * 0.42)
    const p = pts[i]
    ctx.beginPath()
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2)
    ctx.fillStyle = COLORS.body
    ctx.fill()
    // 짝수 마디에 은은한 봄날 세이지 등줄기 무늬
    if (i > 0 && i % 2 === 0) {
      ctx.beginPath()
      ctx.arc(p.x, p.y, Math.max(1.5, radius * 0.42), 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(246, 236, 212, 0.34)'
      ctx.fill()
    }
  }
  // 머리와 방향 벡터
  const h = pts[0]
  const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[game.dir]
  const side = [-d[1], d[0]]
  const nearApple = game.apples.some((a) => Math.hypot(cx(a.x) - h.x, cy(a.y) - h.y) < CELL * 2.2)
  const happy = now - eatAt < 420
  const hurt = game.phase === 'dead' || game.phase === 'over'

  // 가끔 분홍색 혀 날름거리기 (살아 있을 때, 사과 앞이 아닐 때)
  if (!hurt && !nearApple && Math.sin(now / 260) > 0.78) {
    const tx = h.x + d[0] * (CELL / 2 + 4.5)
    const ty = h.y + d[1] * (CELL / 2 + 4.5)
    ctx.strokeStyle = '#e86f7c'
    ctx.lineWidth = 1.8
    ctx.beginPath()
    ctx.moveTo(h.x + d[0] * (CELL / 2 - 1), h.y + d[1] * (CELL / 2 - 1))
    ctx.lineTo(tx, ty)
    ctx.moveTo(tx, ty)
    ctx.lineTo(tx + d[0] * 2.5 + side[0] * 2.2, ty + d[1] * 2.5 + side[1] * 2.2)
    ctx.moveTo(tx, ty)
    ctx.lineTo(tx + d[0] * 2.5 - side[0] * 2.2, ty + d[1] * 2.5 - side[1] * 2.2)
    ctx.stroke()
  }

  ctx.beginPath()
  ctx.arc(h.x, h.y, CELL / 2 + 0.5, 0, Math.PI * 2)
  ctx.fillStyle = COLORS.head
  ctx.fill()

  // 사과 가까이 가면 기대에 찬 입 벌리기 (:O)
  if (!hurt && nearApple) {
    ctx.beginPath()
    ctx.arc(h.x + d[0] * 7, h.y + d[1] * 7, 3.3, 0, Math.PI * 2)
    ctx.fillStyle = '#5a1e1e'
    ctx.fill()
  }

  // 귀여운 볼터치
  for (const s of [-1, 1]) {
    ctx.beginPath()
    ctx.arc(h.x - d[0] * 1 + side[0] * 6.2 * s, h.y - d[1] * 1 + side[1] * 6.2 * s, 2.2, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(235, 130, 128, 0.45)'
    ctx.fill()
  }

  // 눈 (표정: 평상시 / 기쁜 ^ ^ / 충돌 X X)
  for (const s of [-1, 1]) {
    const ex = h.x + d[0] * 3 + side[0] * 4.5 * s
    const ey = h.y + d[1] * 3 + side[1] * 4.5 * s
    if (hurt) {
      ctx.strokeStyle = COLORS.eye
      ctx.lineWidth = 1.8
      ctx.beginPath()
      ctx.moveTo(ex - 2.2, ey - 2.2)
      ctx.lineTo(ex + 2.2, ey + 2.2)
      ctx.moveTo(ex + 2.2, ey - 2.2)
      ctx.lineTo(ex - 2.2, ey + 2.2)
      ctx.stroke()
    } else if (happy) {
      ctx.strokeStyle = COLORS.eye
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(ex, ey + 1, 2.4, Math.PI * 1.15, Math.PI * 1.85)
      ctx.stroke()
    } else {
      ctx.beginPath()
      ctx.arc(ex, ey, 3, 0, Math.PI * 2)
      ctx.fillStyle = COLORS.eye
      ctx.fill()
      ctx.beginPath()
      ctx.arc(ex + d[0] * 1.1, ey + d[1] * 1.1, 1.5, 0, Math.PI * 2)
      ctx.fillStyle = COLORS.pupil
      ctx.fill()
    }
  }
}

function heart(x, y, s, color) {
  ctx.beginPath()
  ctx.moveTo(x, y + s * 0.35)
  ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.35)
  ctx.bezierCurveTo(x - s * 0.5, y + s * 0.65, x, y + s * 0.8, x, y + s)
  ctx.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.65, x + s * 0.5, y + s * 0.35)
  ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.35)
  ctx.fillStyle = color
  ctx.fill()
}

const stageTitle = () => t('{n}단계 · {shape}', { n: game.stage, shape: t(game.shape.name) })

function drawHud() {
  ctx.textBaseline = 'top'
  ctx.textAlign = 'left'
  ctx.font = `700 15px ${FONT}`
  ctx.fillStyle = COLORS.hud
  ctx.fillText(stageTitle(), 10, 5)
  ctx.font = `13px ${FONT}`
  ctx.fillStyle = COLORS.hudSoft
  // 남은 사과: 작은 사과 하나 + 숫자
  ctx.beginPath()
  ctx.arc(16, 30, 5, 0, Math.PI * 2)
  ctx.fillStyle = COLORS.apple
  ctx.fill()
  ctx.fillStyle = COLORS.hudSoft
  ctx.fillText(t('남은 사과 {left} / {goal}', { left: applesLeft(game), goal: game.goal }), 26, 23)
  ctx.textAlign = 'right'
  ctx.font = `700 15px ${FONT}`
  ctx.fillStyle = COLORS.hud
  ctx.fillText(timed() ? t('{n}점', { n: num(game.score) }) : formatTime(runMs), W - 10, 5)
  for (let i = 0; i < 3; i++) heart(W - 16 - i * 17, 23, 13, i < game.hearts ? COLORS.heart : COLORS.heartLost)
  ctx.font = `12px ${FONT}`
  ctx.fillStyle = COLORS.hudSoft
  ctx.fillText(best ? (timed() ? t('최고 {n}점', { n: num(best) }) : t('최고 {n}단계', { n: splitStageTime(best).stages })) : '', W - 66, 24)
}

function drawCenter(lines) {
  const used = lines.filter(([text]) => text)
  const box = 30 + used.length * 26
  ctx.fillStyle = COLORS.shade
  ctx.fillRect(0, HUD + (H - HUD) / 2 - box / 2, W, box)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  used.forEach(([text, size, color], i) => {
    ctx.font = `${size >= 20 ? 700 : 400} ${size}px ${FONT}`
    ctx.fillStyle = color ?? COLORS.hudSoft
    ctx.fillText(text, W / 2, HUD + (H - HUD) / 2 - ((used.length - 1) * 26) / 2 + i * 26)
  })
}

// 판·사과·뱀·점수판 (가운데 글자 없이 - 공유 카드도 이것만 쓴다)
function drawScene(f) {
  const now = performance.now()
  ctx.save()
  if (shakeMs > 0) {
    const mag = (shakeMs / 340) * 6
    ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2)
  }
  ctx.fillStyle = COLORS.bg
  ctx.fillRect(0, 0, W, H)
  drawBoard()
  const isLast = game.apples.length === 1
  for (const a of game.apples) drawApple(a, now, isLast)
  drawSnake(f, now)
  for (const p of fxParts) {
    ctx.save()
    ctx.globalAlpha = Math.max(0, p.life)
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  for (const p of fxPopups) {
    const k = (now - p.t0) / p.dur
    if (k < 0 || k >= 1) continue
    ctx.save()
    ctx.globalAlpha = 1 - k
    ctx.font = `800 14px ${FONT}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = p.color
    ctx.fillText(p.text, p.x, p.y - k * 24)
    ctx.restore()
  }
  drawHud()
  ctx.restore()
}

function overlay() {
  const p = game.phase
  const again = held() ? t('눌러서 계속') : ''
  if (paused) return drawCenter([[t('잠깐 멈춤'), 22, COLORS.hud], [t('방향키나 화면을 누르면 계속'), 14]])
  if (p === 'ready') {
    const first = !started && game.fromStage === 1 && game.stage === 1
    const faster = !timed() && game.stage > 1 && (game.stage - 1) % LAP === 0
    const title = first
      ? mode === 'daily' ? t('오늘의 90초 · {day}', { day: dayLabel() }) : timed() ? t('90초 게임') : t('봄날 뱀 게임')
      : stageTitle()
    return drawCenter([
      [title, 22, COLORS.hud],
      [first && mode === 'daily' ? t('오늘은 모두 같은 판. 누가 더 많이 모을까?') : first && timed() ? t('1단계부터 · 사과를 먹어 점수로 겨뤄요') : '', 14, COLORS.gold],
      [t('사과 {n}개를 다 먹으면 통과', { n: game.goal }), 14],
      [hasTrap(game.stage) ? t('가운데 구멍 조심!') : '', 14, COLORS.gold],
      [faster ? t('빨라져요 ×{x}', { x: speedX() }) : '', 15, COLORS.gold],
      [first && timed() ? t('방향키나 화면을 밀어서 출발하면 시계가 돕니다') : t('방향키나 화면을 밀어서 출발'), 14],
    ])
  }
  if (p === 'cleared') {
    return drawCenter(timed()
      ? [[t('{n}단계 통과! +{bonus}점', { n: game.stage, bonus: clearBonus90(game.stage) }), 24, COLORS.hud], [t('{n}점', { n: num(game.score) }), 14, COLORS.gold]]
      : [[t('{n}단계 통과!', { n: game.stage }), 24, COLORS.hud], [formatTime(runMs), 14, COLORS.gold], [again, 14]])
  }
  if (p === 'dead') {
    return drawCenter([[CRASH[game.crash], 22, COLORS.hud], [heartsLeft(), 14], [timed() ? t('같은 단계 다시 합니다') : held() ? t('눌러서 이 단계 다시') : '', 14]])
  }
  if (p === 'over') {
    if (timed()) {
      return drawCenter([
        [t('{n}점', { n: num(finalScore) }), 28, COLORS.hud],
        [t(game.timeUp ? '90초 끝!' : '하트를 다 썼어요'), 14, COLORS.gold],
        [newRecord ? t('최고 기록!') : t('최고 {best}', { best: bestText(best) }), 14, newRecord ? COLORS.gold : COLORS.hudSoft],
        [`${t('{n}단계 통과', { n: clearedOf() })} · ${t('사과 {n}개', { n: game.eaten })}`, 14],
        [held() ? t('눌러서 다시') : '', 14],
      ])
    }
    return drawCenter([
      [t('{n}단계 통과', { n: clearedOf() }), 28, COLORS.hud],
      [newRecord ? t('최고 기록!') : t('최고 {best}', { best: bestText(best) }), 14, newRecord ? COLORS.gold : COLORS.hudSoft],
      [`${formatTime(runMs)} · ${t('사과 {n}개', { n: game.eaten })}`, 14],
      [held() ? t('눌러서 다시') : '', 14],
    ])
  }
}

/* ---------- 돌리기 ---------- */

let last = 0
function frame(ts) {
  if (!last) last = ts
  const dt = Math.min((ts - last) / 1000, 0.1) // 탭을 다시 열었을 때 한꺼번에 가지 않게 자른다
  last = ts
  if (shakeMs > 0) shakeMs = Math.max(0, shakeMs - dt * 1000)
  for (let i = fxParts.length - 1; i >= 0; i--) {
    const p = fxParts[i]
    p.x += p.vx * dt
    p.y += p.vy * dt
    p.life -= p.fade * dt
    if (p.life <= 0) fxParts.splice(i, 1)
  }
  while (fxPopups.length && ts - fxPopups[0].t0 > fxPopups[0].dur) fxPopups.shift()
  // 여유모드: 연습은 뱀이 느려지고, 90초는 시간이 35% 늘어난다 (둘 다 겹치지 않게)
  const len = tickOf(game.stage, mode) * (!timed() && shell.isEasy() ? 1.35 : 1)
  if (timed() && started && !paused && !run90.finished) {
    if (remainingMs(ninety, ts) <= 0) {
      // 90초 끝 - 부분 진행까지 점수로 센다
      if (expire90(game)) finish()
    } else if ((game.phase === 'cleared' || game.phase === 'dead') && ts - phaseAt > (game.phase === 'cleared' ? CLEAR_HOLD_MS : DEAD_HOLD_MS)) {
      // 통과·충돌 뒤 저절로 다음 판 출발 (시계는 계속 간다)
      advance()
      if (go(game)) onGo()
    }
  }
  if (game.phase === 'playing' && !paused) {
    acc += dt
    runMs += dt * 1000
    while (acc >= len && game.phase === 'playing') {
      acc -= len
      step()
    }
    if (game.phase !== 'playing') acc = 0
  }
  showSpeed()
  if (timed()) ninetyBar.update(ninety, ts, t('{n}점', { n: num(run90.finished ? finalScore : game.score) }))
  drawScene(game.phase === 'playing' ? Math.min(acc / len, 1) : 1)
  overlay()
  requestAnimationFrame(frame)
}

resize()
window.addEventListener('resize', resize)
showMode()
requestAnimationFrame(frame)
hall.show(boardOf(mode))
// 광고는 처음부터 게임과 놀이 방법 사이에 둔다 (/js/ad.js)
mountAd()
