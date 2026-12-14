// 봄날 짝맞추기 - 화면·입력 (규칙은 logic.js)
//
// 기록과 설정은 이 브라우저(localStorage)에만 남는다.
// (명예의 전당에 이니셜을 남길 때만 이니셜·기록·날짜를 순위표 서버에 보낸다 - /js/scores.js. 보통 모드만)
// 전문가 모드: 단계마다 제한 시간(logic.js expertLimitMs). '눌러서 시작' → 3초 미리 보기 → 시계. 시간이 다 되면 같은 단계 처음부터.
import { track, store } from '../../js/browser.js'
import { createSound, bindSoundButton, FANFARE, GO, TIME_UP } from '../../js/sound.js'
import { celebrate } from '../../js/celebrate.js'
import { mountAd } from '../../js/ad.js'
import { createHall } from '../../js/scores.js'
import { createShare } from '../../js/share.js'
import { createShell } from '../../js/shell.js'
import { popBadge, shakeEl } from '../../js/fx.js'
import { makeT } from '../../js/lang.js'
import * as dicts from './strings.js'
import { createTimer, startTimer, pauseTimer, timerMs, isRunning, formatTime } from '../../js/timer.js'
import { STAGES, MAX_STAGE, THEMES, clampStage, pairsOf, createGame, flip, hideMiss, isFaceUp, expertLimitMs } from './logic.js'

const BEST_KEY = 'bomnal-memory-best-v1' // 보통 모드 단계별 최고 기록 (예전부터 쓰던 키 그대로)
const PREF_KEY = 'bomnal-memory-pref-v1'
const SOUND_KEY = 'bomnal-memory-sound-v1'
const MODE_KEY = 'bomnal-memory-mode-v1'
const EXPERT_KEY = 'bomnal-memory-expert-v1' // 전문가 모드 { stage, clears: 깬 단계 수, best: { 단계: { ms, tries } } }
const HIDE_AFTER_MS = 900 // 틀린 두 장을 보여 주는 시간
const PEEK_SECONDS = 3 // 판을 깔면 모든 카드를 이만큼 보여 준 뒤 덮는다
const CELEBRATE_MS = 2600
const NEXT_AFTER_MS = 5000 // '기록 공유'를 누를 틈을 둔다. 누르면 넘어가지 않는다
const LOW_MS = 10000 // 남은 시간이 이보다 적으면 시계가 빨개진다

// 이 모듈 자리 기준 주소 - 영어 페이지(/en/games/memory/)도 같은 그림을 쓴다
const faceUrl = (theme, face) => new URL(`cards/${theme.key}/${String(face + 1).padStart(2, '0')}.webp`, import.meta.url).href

// 단계마다(STAGES 순서대로) 판 최대 너비와 카드 사이. 판이 화면 높이를 넘지 않게 하는 계산은 memory.css 에 있다
const LOOK = [
  { max: '260px', gap: '10px' },
  { max: '340px', gap: '8px' },
  { max: '400px', gap: '7px' },
  { max: '460px', gap: '6px' },
  { max: '460px', gap: '5px' },
]

const TUNES = {
  flip: [[700, 0.03, 0]],
  match: [[784, 0.06, 0], [1047, 0.1, 70]],
  miss: [[300, 0.08, 0]],
  go: GO,
  over: TIME_UP,
  fanfare: FANFARE,
}

const t = makeT(dicts)
const $ = (sel) => document.querySelector(sel)
const boardBox = $('#board')
const wrapBox = boardBox.parentElement
const stageBox = $('#stages')
const themeBox = $('#themes')
const timerBox = $('#timer')
const statBox = $('#stat')
const noteBox = $('#note')
const pauseBtn = $('#pause')
const newBtn = $('#new')
const soundBtn = $('#sound')
const confetti = $('#confetti')
const modeBtns = { normal: $('#mode-normal'), expert: $('#mode-expert') }
const clockBox = $('#clock')
const coverBox = $('#cover')
const coverGo = $('#cover-go')
const hallHere = $('#hall-here')

const Sound = createSound(SOUND_KEY, TUNES)
const hall = createHall('memory')
const share = createShare({ wrap: wrapBox, game: t('봄날 짝맞추기'), path: '/games/memory/', onOpen: () => holdForShare() })
const shell = createShell({ gameId: 'memory' })
const peekSecs = () => (shell.isEasy() ? 4.5 : PEEK_SECONDS)
const limitMs = (st, cl) => Math.round(expertLimitMs(st, cl) * (shell.isEasy() ? 1.35 : 1))

const pref = { stage: 1, theme: THEMES[0].key, ...store.read(PREF_KEY, {}) }
pref.stage = clampStage(pref.stage)
if (!THEMES.some((th) => th.key === pref.theme)) pref.theme = THEMES[0].key
const themeOf = () => THEMES.find((th) => th.key === pref.theme)
const bests = store.read(BEST_KEY, {}) // { 단계: { ms, tries } } - 시간과 횟수는 따로 가장 좋은 값
const expert = { stage: 1, clears: 0, best: {}, ...store.read(EXPERT_KEY, {}) }
expert.stage = clampStage(expert.stage)
if (!Number.isInteger(expert.clears) || expert.clears < 0) expert.clears = 0
if (!expert.best || typeof expert.best !== 'object') expert.best = {}
let mode = store.read(MODE_KEY, 'normal') === 'expert' ? 'expert' : 'normal'
const isExpert = () => mode === 'expert'
// 지금 모드의 단계 - 보통·전문가는 단계를 따로 기억한다
const stage = () => (isExpert() ? expert.stage : pref.stage)
// 방문 통계 이벤트 - 전문가 모드는 이름에 expert 를 넣는다 (memory_start / memory_expert_start …)
const logEvent = (name) => track(isExpert() ? `memory_expert_${name}` : `memory_${name}`)

const view = {
  game: null,
  timer: createTimer(),
  paused: false,
  peeking: false, // 처음 몇 초 모든 카드를 보여 주는 중 - 이때는 누를 수 없고 시계도 안 간다
  peekTimer: 0,
  started: false, // 이번 판에 카드를 한 장이라도 뒤집었는지
  hideTimer: 0, // 틀린 두 장을 덮으려고 걸어 둔 예약
  nextTimer: 0, // 다 찾은 뒤 다음 단계로 넘어가려고 걸어 둔 예약
  holdNext: false, // '기록 공유'를 눌렀다 - 자동으로 넘어가지 않는다
  waiting: false, // 전문가 모드에서 '눌러서 시작'을 기다리는 중
  over: false, // 전문가 모드에서 시간이 다 됐다
  limit: 0, // 전문가 모드 제한 시간 (ms)
  cards: [], // 지금 판의 카드 버튼들
}

/* ---------- 단계 버튼 (한 번만) ---------- */

const stageButtons = STAGES.map(({ cols, rows }, k) => {
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'opt mm-lv'
  btn.innerHTML = `${t('{n}단계', { n: k + 1 })}<small>${cols}×${rows}</small>`
  btn.setAttribute('aria-label', `${t('{n}단계', { n: k + 1 })} ${cols}×${rows}`)
  btn.addEventListener('click', () => newGame(k + 1))
  stageBox.appendChild(btn)
  return btn
})

const themeButtons = THEMES.map((theme) => {
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'opt mm-theme'
  btn.innerHTML = `<img src="${faceUrl(theme, 0)}" alt="" width="20" height="30" />${t(theme.name)}`
  btn.addEventListener('click', () => {
    pref.theme = theme.key
    newGame(stage())
  })
  themeBox.appendChild(btn)
  return btn
})

/* ---------- 판 깔기 ---------- */

// go: 전문가 모드에서 '눌러서 다시'로 온 것 - '눌러서 시작' 없이 바로 미리 보기부터
function newGame(n, { go = false } = {}) {
  clearTimeout(view.hideTimer)
  clearTimeout(view.nextTimer)
  clearTimeout(view.peekTimer)
  if (isExpert()) {
    expert.stage = clampStage(n)
    store.write(EXPERT_KEY, expert)
  }
  else pref.stage = clampStage(n)
  store.write(PREF_KEY, pref) // 그림 고르기는 두 모드가 같이 쓴다
  const theme = themeOf()
  view.game = createGame(stage(), theme.count)
  view.timer = createTimer()
  view.paused = false
  view.started = false
  view.holdNext = false
  view.over = false
  view.waiting = isExpert() && !go
  view.limit = isExpert() ? limitMs(stage(), expert.clears) : 0
  share.hide()
  coverBox.hidden = true
  if (!isExpert()) hall.show(stage())

  const look = LOOK[stage() - 1]
  boardBox.style.setProperty('--cols', String(view.game.cols))
  boardBox.style.setProperty('--rows', String(view.game.rows))
  boardBox.style.setProperty('--max', look.max)
  boardBox.style.setProperty('--gap', look.gap)
  boardBox.replaceChildren()
  // 앞면 그림은 뒷면에 가려 있어도 판을 깔 때 바로 받는다 - 뒤집는 순간 빈 카드가 보이지 않게
  view.cards = view.game.cards.map((face, i) => {
    const card = document.createElement('button')
    card.type = 'button'
    card.className = 'mm-card'
    card.innerHTML = `<span class="mm-inner"><span class="mm-side mm-back"></span><span class="mm-side mm-front"><img src="${faceUrl(theme, face)}" alt="" draggable="false" /></span></span>`
    card.addEventListener('click', () => pickCard(i))
    boardBox.appendChild(card)
    return card
  })

  render()
  if (view.waiting) showCover('start')
  else {
    if (isExpert()) begin()
    else peek(peekSecs())
  }
}

// 모든 카드를 앞면으로 보여 주며 초를 센다. 다 세면 덮고 시작 (전문가 모드는 이때부터 시계가 돈다)
function peek(left) {
  view.peeking = left > 0
  if (view.peeking) {
    note(t('잘 봐 두세요 - {n}초 뒤에 덮습니다', { n: left }))
    view.peekTimer = setTimeout(() => peek(left - 1), 1000)
  } else {
    if (isExpert()) startTimer(view.timer, Date.now())
    note(hintLine())
    // 미리 보기 동안 다른 탭으로 갔으면 시계를 켠 채 바로 멈춘다 (가린 탭에서 시간이 흐르지 않게)
    if (isExpert() && document.hidden) togglePause()
  }
  render()
}

const hintLine = () => {
  if (isExpert()) {
    const best = expert.best[stage()]
    const parts = [t('전문가 {n}단계', { n: stage() }), t('{time} 안에', { time: formatTime(view.limit) }), best && t('최고 {time}', { time: formatTime(best.ms) })]
    return parts.filter(Boolean).join(' · ')
  }
  const best = bests[stage()]
  return best
    ? t('{n}단계 최고 기록 {time} · 최소 {tries}번', { n: stage(), time: formatTime(best.ms), tries: best.tries })
    : t('{n}단계 - 첫 기록을 남겨 보세요', { n: stage() })
}

/* ---------- 전문가 모드: 눌러서 시작 · 시간 끝 ---------- */

// 판을 가리는 덮개. kind 'start' 눌러서 시작 · 'over' 시간이 다 됐다
function showCover(kind) {
  coverBox.dataset.kind = kind
  if (kind === 'start') {
    $('#cover-title').textContent = t('전문가 {n}단계', { n: stage() })
    $('#cover-sub').textContent = t('짝 {pairs}개 · {s}초 안에 (미리 보기 {peek}초 뒤부터)', { pairs: pairsOf(stage()), s: Math.round(view.limit / 1000), peek: peekSecs() })
    coverGo.textContent = t('눌러서 시작')
    note(t('전문가 {n}단계 - 누르면 미리 보기 뒤 시계가 돕니다', { n: stage() }))
  } else {
    $('#cover-title').textContent = t('시간이 다 됐어요')
    $('#cover-sub').textContent = t('짝 {found}/{pairs} · {n}단계를 처음부터 다시 합니다', { found: view.game.found, pairs: pairsOf(stage()), n: stage() })
    coverGo.textContent = t('눌러서 다시')
  }
  coverBox.hidden = false
  coverGo.focus({ preventScroll: true })
  render()
}

function coverAction() {
  if (coverBox.hidden) return
  if (coverBox.dataset.kind === 'start') begin()
  else newGame(stage(), { go: true })
}

function begin() {
  coverBox.hidden = true
  view.waiting = false
  logEvent('start')
  Sound.play('go')
  peek(peekSecs())
}

function expire() {
  view.over = true
  clearTimeout(view.hideTimer)
  pauseTimer(view.timer, Date.now())
  logEvent('over')
  Sound.play('over')
  note(t('시간이 다 됐어요. 누르면 {n}단계를 처음부터 다시 합니다', { n: stage() }))
  showCover('over')
}

// 남은 시간 (ms). 전문가 모드가 아니면 0
const timeLeft = () => (isExpert() ? Math.max(0, view.limit - timerMs(view.timer, Date.now())) : 0)

/* ---------- 뒤집기 ---------- */

let matchStreak = 0

function pickCard(i) {
  const game = view.game
  if (!game || view.paused || view.peeking || view.waiting || view.over) return
  clearTimeout(view.hideTimer) // 틀린 두 장이 열려 있으면 flip() 이 먼저 덮는다
  const res = flip(game, i)
  if (res === 'none') return

  if (!view.started) {
    view.started = true
    matchStreak = 0
    if (!isExpert()) logEvent('start') // 전문가 모드는 '눌러서 시작' 때 센다
  }
  startTimer(view.timer, Date.now()) // 이미 가고 있으면 그대로

  if (res === 'match') {
    matchStreak += 1
    Sound.play('match')
    if (matchStreak >= 2) {
      popBadge(wrapBox, t('🔥 {n}연속 짝!', { n: matchStreak }), { tone: matchStreak >= 4 ? 'coral' : 'gold' })
      shell.setTempo((shell.isEasy() ? 0.84 : 1) * Math.min(1.18, 1 + matchStreak * 0.04))
    }
  } else if (res === 'miss') {
    matchStreak = 0
    shell.setTempo(shell.isEasy() ? 0.84 : 1)
    Sound.play('miss')
    shakeEl(boardBox)
    view.hideTimer = setTimeout(() => {
      if (hideMiss(game)) render()
    }, HIDE_AFTER_MS)
  } else Sound.play('flip')

  render()
  if (game.done) finish()
}

function finish() {
  const game = view.game
  pauseTimer(view.timer, Date.now())
  const ms = timerMs(view.timer, Date.now())
  const n = stage()
  const next = Math.min(n + 1, MAX_STAGE)
  let detail = t('{n}번 뒤집어서', { n: game.tries })
  const found = t('다 찾았어요! {time}', { time: formatTime(ms) })
  const nextUp = t('곧 {n}단계', { n: next })
  if (isExpert()) {
    const left = timeLeft()
    expert.clears += 1
    const old = expert.best[n]
    const fastest = !old || ms < old.ms
    const fewest = !old || game.tries < old.tries
    if (fastest || fewest) expert.best[n] = { ms: fastest ? ms : old.ms, tries: fewest ? game.tries : old.tries }
    store.write(EXPERT_KEY, expert)
    const leftText = t('{s}초 남기고', { s: (left / 1000).toFixed(1) })
    detail = `${leftText} · ${detail}`
    note([found, t('{n}번', { n: game.tries }), fastest ? `${leftText} - ${t('최고 기록')}` : leftText, nextUp].join(' · '))
  } else {
    const old = bests[n]
    const fastest = !old || ms < old.ms
    const fewest = !old || game.tries < old.tries
    if (fastest || fewest) {
      bests[n] = { ms: fastest ? ms : old.ms, tries: fewest ? game.tries : old.tries }
      store.write(BEST_KEY, bests)
    }
    const praise = fastest && fewest ? t('시간·횟수 모두 최고 기록') : fastest ? t('최고 기록') : fewest ? t('최소 횟수 기록') : ''
    const count = t('{n}번', { n: game.tries })
    note([found, praise ? `${count} - ${praise}` : count, nextUp].join(' · '))
  }
  logEvent('clear')
  Sound.play('fanfare')
  celebrate(confetti, { duration: CELEBRATE_MS })
  share.show({ mode, headline: t('{n}단계 {time}', { n, time: formatTime(ms) }), detail, shot: () => cardsShot(game) })
  // 1~5등에 들면 이니셜을 받고(보통 모드만), 창을 닫은 뒤에 다음 단계로 넘어간다
  // (그사이 다른 판을 골랐거나 '기록 공유'를 눌렀으면 넘기지 않는다)
  const offered = isExpert() ? Promise.resolve() : hall.offer(n, ms)
  offered.then(() => {
    if (view.game === game && !view.holdNext) view.nextTimer = setTimeout(() => newGame(next), NEXT_AFTER_MS)
  })
  render() // 시계가 멈췄으니 '잠깐 멈춤'을 끈다
}

// '기록 공유'를 누르면 자동으로 다음 단계로 넘어가지 않는다 (공유하는 사이 판이 바뀌지 않게)
function holdForShare() {
  view.holdNext = true
  clearTimeout(view.nextTimer)
  note(t('공유를 마치면 단계를 고르거나 다시를 누르세요'))
}

// 공유 카드에 넣을 다 찾은 판 - 카드 그림을 판 모양대로 (늘 밝은 바탕)
function cardsShot(game) {
  const CW = 120
  const CH = 180
  const GAP = 10
  const pad = 12
  const cv = document.createElement('canvas')
  cv.width = pad * 2 + game.cols * CW + (game.cols - 1) * GAP
  cv.height = pad * 2 + game.rows * CH + (game.rows - 1) * GAP
  const ctx = cv.getContext('2d')
  ctx.fillStyle = '#fffdf8'
  ctx.fillRect(0, 0, cv.width, cv.height)
  view.cards.forEach((card, i) => {
    const x = pad + (i % game.cols) * (CW + GAP)
    const y = pad + Math.floor(i / game.cols) * (CH + GAP)
    ctx.save()
    ctx.beginPath()
    if (ctx.roundRect) ctx.roundRect(x, y, CW, CH, 12)
    else ctx.rect(x, y, CW, CH)
    ctx.clip()
    const img = card.querySelector('img')
    if (img?.complete && img.naturalWidth) {
      // object-fit: cover 처럼 잘라 넣는다
      const k = Math.max(CW / img.naturalWidth, CH / img.naturalHeight)
      const w = img.naturalWidth * k
      const h = img.naturalHeight * k
      ctx.drawImage(img, x + (CW - w) / 2, y + (CH - h) / 2, w, h)
    } else {
      ctx.fillStyle = '#ece3d2'
      ctx.fillRect(x, y, CW, CH)
    }
    ctx.restore()
    ctx.strokeStyle = '#5e6d52'
    ctx.lineWidth = 4
    ctx.beginPath()
    if (ctx.roundRect) ctx.roundRect(x + 2, y + 2, CW - 4, CH - 4, 10)
    else ctx.rect(x + 2, y + 2, CW - 4, CH - 4)
    ctx.stroke()
  })
  return cv
}

/* ---------- 그리기 ---------- */

function render() {
  const game = view.game
  showMode()
  if (!game) return
  // 멈춤·전문가 시작 전·시간 끝에는 판을 가린다
  boardBox.classList.toggle('paused', view.paused || view.waiting || view.over)
  const missed = game.open.length === 2 ? new Set(game.open) : new Set()

  view.cards.forEach((card, i) => {
    const up = view.peeking || isFaceUp(game, i)
    card.classList.toggle('up', up)
    card.classList.toggle('got', game.matched[i])
    card.classList.toggle('miss', missed.has(i))
    card.disabled = game.matched[i] || view.peeking || view.waiting || view.over
    const state = up ? t('그림 {n}', { n: game.cards[i] + 1 }) : t('뒤집힘')
    const label = t('{n}번 카드 {state}', { n: i + 1, state })
    card.setAttribute('aria-label', game.matched[i] ? `${label} · ${t('짝 찾음')}` : label)
  })

  statBox.textContent = t('짝 {found}/{pairs} · {tries}번', { found: game.found, pairs: pairsOf(stage()), tries: game.tries })
  stageButtons.forEach((btn, k) => btn.classList.toggle('on', k + 1 === stage()))
  themeButtons.forEach((btn, k) => btn.classList.toggle('on', THEMES[k].key === pref.theme))
  pauseBtn.textContent = view.paused ? t('이어서 하기') : t('잠깐 멈춤')
  pauseBtn.disabled = (!isRunning(view.timer) && !view.paused) || view.over
}

const note = (text) => {
  noteBox.textContent = text
}

/* ---------- 모드 ---------- */

function showMode() {
  for (const [m, btn] of Object.entries(modeBtns)) btn.setAttribute('aria-pressed', String(m === mode))
  clockBox.hidden = !isExpert()
  hallHere.hidden = isExpert() // 명예의 전당은 보통 모드 기록만
}

function setMode(next) {
  if (next === mode) return
  mode = next
  store.write(MODE_KEY, mode)
  newGame(stage())
}
modeBtns.normal.addEventListener('click', () => setMode('normal'))
modeBtns.expert.addEventListener('click', () => setMode('expert'))

/* ---------- 타이머 ---------- */

let shownClock = ''
function clockTick() {
  const shown = formatTime(timerMs(view.timer, Date.now()))
  if (timerBox.textContent !== shown) timerBox.textContent = shown
  if (!isExpert() || !view.game) return
  // 전문가 모드: 남은 시간을 세고, 다 되면 끝
  if (isRunning(view.timer) && !view.over && !view.game.done && timeLeft() <= 0) expire()
  const left = timeLeft()
  const text = t('⏱ {s}초', { s: (left / 1000).toFixed(1) })
  if (text !== shownClock) {
    shownClock = text
    clockBox.textContent = text
  }
  clockBox.classList.toggle('low', isRunning(view.timer) && left < LOW_MS)
}
// 전문가 시계가 도는 동안만 0.1초마다(소수 한 자리), 그 밖에는 0.25초마다 (초 단위만 보이니 그걸로 충분하다)
;(function loop() {
  clockTick()
  setTimeout(loop, isExpert() && isRunning(view.timer) ? 100 : 250)
})()

function togglePause() {
  if (!view.game || view.over) return
  if (view.paused) {
    view.paused = false
    startTimer(view.timer, Date.now())
    note(hintLine())
  } else {
    if (!isRunning(view.timer)) return
    pauseTimer(view.timer, Date.now())
    view.paused = true
    note(t('멈춰 두었어요. 이어서 하기를 누르세요.'))
  }
  render()
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden && isRunning(view.timer) && !view.paused) togglePause()
})

/* ---------- 버튼·자판 ---------- */

pauseBtn.addEventListener('click', togglePause)
newBtn.addEventListener('click', () => newGame(stage()))
bindSoundButton(soundBtn, Sound)
coverBox.addEventListener('click', coverAction)

window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return
  // 덮개가 떠 있으면 엔터·스페이스로 시작/다시 (덮개 단추에 초점이 있으면 단추가 받는다)
  if (!coverBox.hidden && (e.code === 'Enter' || e.code === 'Space') && !e.target.closest?.('button')) {
    e.preventDefault()
    coverAction()
    return
  }
  if (e.code === 'KeyP') togglePause()
  if (e.code === 'KeyN') newGame(stage())
  if (e.code === 'KeyM') soundBtn.click()
})

/* ---------- 시작 ---------- */

newGame(stage())
// 광고는 처음부터 게임과 놀이 방법 사이에 둔다 (/js/ad.js)
mountAd()
