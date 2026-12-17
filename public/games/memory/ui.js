// 봄날 짝맞추기 - 화면·입력 (규칙은 logic.js)
//
// 메인 모드는 90초 단계 러시: '눌러서 시작' → 1단계 미리 보기부터 전체 90초 카운트다운(js/ninety.js).
// 단계를 깨면 저절로 다음 단계(시간 이월, 미리 보기도 시계 안), 5단계 뒤에는 5단계를 재배열해 반복한다.
// 카드 배치는 고정 씨앗이라 전원에게 같고, 끝나면 memory90 '90s' 리그에 점수를 올린다.
// 여유모드는 시간이 35% 늘어나고 글로벌 순위에서는 빠진다 (기존 정책).
// 연습 모드(기존 보통)는 순위 제외: 단계 골라 무제한으로, 단계별 최고 시간·최소 횟수만 이 브라우저에 남는다.
// 기록과 설정은 이 브라우저(localStorage)에만 남는다. (명예의 전당에 이니셜을 남길 때만 서버로 보낸다 - /js/scores.js)
import { track, store } from '../../js/browser.js'
import { createSound, bindSoundButton, FANFARE, GO, TIME_UP } from '../../js/sound.js'
import { celebrate } from '../../js/celebrate.js'
import { mountAd } from '../../js/ad.js'
import { createHall } from '../../js/scores.js'
import { createShare } from '../../js/share.js'
import { createShell } from '../../js/shell.js'
import { popBadge, shakeEl } from '../../js/fx.js'
import { makeT, num } from '../../js/lang.js'
import * as dicts from './strings.js'
import { createTimer, startTimer, pauseTimer, timerMs, isRunning, formatTime } from '../../js/timer.js'
import { createNinety, startNinety, pauseNinety, remainingMs, mountNinetyBar } from '../../js/ninety.js'
import {
  STAGES, MAX_STAGE, THEMES, clampStage, pairsOf, peekSeconds, createGame, createGame90, flip, hideMiss, isFaceUp,
  SCORE90, clearBonus90, nextStage90, createRun90, scoreFlip90, finalScore90,
} from './logic.js'

const BEST_KEY = 'bomnal-memory-best-v1' // 연습 단계별 최고 기록 (예전 보통 모드 키 그대로)
const BEST90_KEY = 'bomnal-memory-90-best-v1' // 90초 최고 점수
const PREF_KEY = 'bomnal-memory-pref-v1'
const SOUND_KEY = 'bomnal-memory-sound-v1'
const MODE_KEY = 'bomnal-memory-mode-v1' // '90s' | 'practice' (예전 normal·expert 값은 90초로 연다)
const HIDE_AFTER_MS = 900 // 틀린 두 장을 보여 주는 시간
const CELEBRATE_MS = 2600
const CLEAR90_MS = 700 // 90초에서 단계를 깨고 다음 판을 까는 사이 (시계는 계속 간다)
const NEXT_AFTER_MS = 5000 // 연습: '기록 공유'를 누를 틈을 둔다. 누르면 넘어가지 않는다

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
const modeBtns = { '90s': $('#mode-90'), practice: $('#mode-practice') }
const ninetyBox = $('#ninety')
const ninetyBar = mountNinetyBar(ninetyBox)
const coverBox = $('#cover')
const coverGo = $('#cover-go')
const hallHere = $('#hall-here')

const Sound = createSound(SOUND_KEY, TUNES)
// 명예의 전당은 90초 리그(memory90 '90s' 판)만 쓴다. 연습은 글로벌 순위 제외,
// 예전 단계별 시간 판(memory)은 과거 기록용으로 scores-rules 에만 남긴다
const hall = createHall('memory90')
const share = createShare({ wrap: wrapBox, game: t('봄날 짝맞추기'), path: '/games/memory/', onOpen: () => holdForShare() })
let mode = store.read(MODE_KEY, '90s') === 'practice' ? 'practice' : '90s'
const is90 = () => mode === '90s'
const shell = createShell({
  gameId: 'memory',
  onAccessibilityChange: (state) => {
    // 90초 도중에 여유모드를 켜면 남은 판 전체를 35% 늘리고 순위에서는 뺀다 (arrows·snake 와 같은 방식)
    if (!state.easyMode || !is90() || !view.started || view.finished || view.run90?.extended) return
    view.ninety.durationMs = Math.round(view.ninety.durationMs * 1.35)
    view.run90.easy = true
    view.run90.extended = true
  },
})
// 미리 보기 초 - 단계별 2~6초, 여유모드는 35% 길게
const peekSecs = (stage) => Math.round(peekSeconds(stage) * (shell.isEasy() ? 1.35 : 1))

const pref = { stage: 1, theme: THEMES[0].key, ...store.read(PREF_KEY, {}) }
pref.stage = clampStage(pref.stage)
if (!THEMES.some((th) => th.key === pref.theme)) pref.theme = THEMES[0].key
const themeOf = () => THEMES.find((th) => th.key === pref.theme)
const bests = store.read(BEST_KEY, {}) // 연습 { 단계: { ms, tries } } - 시간과 횟수는 따로 가장 좋은 값
const logEvent = (name) => track(is90() ? `memory_90_${name}` : `memory_${name}`)

const view = {
  game: null,
  timer: createTimer(), // 연습 시계
  ninety: createNinety(), // 90초 카운트다운
  run90: null, // 90초 점수 상태 (logic.js createRun90 + easy·extended)
  stage90: 1,
  lap: 0, // 5단계를 몇 번째로 다시 까는가
  finalScore: 0,
  paused: false,
  peeking: false, // 처음 몇 초 모든 카드를 보여 주는 중 - 이때는 누를 수 없다 (90초는 시계가 간다)
  peekLeft: 0,
  peekTimer: 0,
  started: false, // 90초: 시작을 눌렀다 · 연습: 카드를 한 장이라도 뒤집었다
  hideTimer: 0, // 틀린 두 장을 덮으려고 걸어 둔 예약
  nextTimer: 0, // 다음 단계로 넘어가려고 걸어 둔 예약
  pendingAdvance: false, // 90초 단계 통과 뒤 멈춰 있어 다음 판을 미뤄 둔 상태
  holdNext: false, // 연습에서 '기록 공유'를 눌렀다 - 자동으로 넘어가지 않는다
  waiting: false, // 90초 '눌러서 시작'을 기다리는 중
  finished: false, // 90초가 끝났다
  cards: [], // 지금 판의 카드 버튼들
}

/* ---------- 단계·그림 버튼 (한 번만) ---------- */

const stageButtons = STAGES.map(({ cols, rows }, k) => {
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'opt mm-lv'
  btn.innerHTML = `${t('{n}단계', { n: k + 1 })}<small>${cols}×${rows}</small>`
  btn.setAttribute('aria-label', `${t('{n}단계', { n: k + 1 })} ${cols}×${rows}`)
  btn.addEventListener('click', () => newPractice(k + 1))
  stageBox.appendChild(btn)
  return btn
})

const themeButtons = THEMES.map((theme) => {
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'opt mm-theme'
  btn.innerHTML = `<img src="${faceUrl(theme, 0)}" alt="" width="20" height="30" />${t(theme.name)}`
  btn.addEventListener('click', () => {
    if (is90() && view.started && !view.finished) return // 도는 판은 그림을 바꾸지 않는다 (배치가 같아도 판이 끊긴다)
    pref.theme = theme.key
    store.write(PREF_KEY, pref)
    if (is90()) newRun90()
    else newPractice(pref.stage)
  })
  themeBox.appendChild(btn)
  return btn
})

/* ---------- 판 깔기 ---------- */

function clearTimers() {
  clearTimeout(view.hideTimer)
  clearTimeout(view.nextTimer)
  clearTimeout(view.peekTimer)
}

// 지금 view.game 을 화면에 깐다. 앞면 그림은 뒷면에 가려 있어도 바로 받는다 - 뒤집는 순간 빈 카드가 보이지 않게
function deal() {
  const theme = themeOf()
  const look = LOOK[view.game.stage - 1]
  boardBox.style.setProperty('--cols', String(view.game.cols))
  boardBox.style.setProperty('--rows', String(view.game.rows))
  boardBox.style.setProperty('--max', look.max)
  boardBox.style.setProperty('--gap', look.gap)
  boardBox.replaceChildren()
  view.cards = view.game.cards.map((face, i) => {
    const card = document.createElement('button')
    card.type = 'button'
    card.className = 'mm-card'
    card.innerHTML = `<span class="mm-inner"><span class="mm-side mm-back"></span><span class="mm-side mm-front"><img src="${faceUrl(theme, face)}" alt="" draggable="false" /></span></span>`
    card.addEventListener('click', () => pickCard(i))
    boardBox.appendChild(card)
    return card
  })
}

// 연습 판 하나를 새로 깔고 미리 보기부터
function newPractice(n) {
  clearTimers()
  pref.stage = clampStage(n)
  store.write(PREF_KEY, pref)
  view.game = createGame(pref.stage, themeOf().count)
  view.timer = createTimer()
  view.paused = false
  view.started = false
  view.holdNext = false
  view.waiting = false
  view.finished = false
  matchStreak = 0
  share.hide()
  coverBox.hidden = true
  deal()
  peek(peekSecs(pref.stage))
}

// 90초 한 판을 새로 연다 (아직 시작 전 - 눌러야 시계가 간다)
function newRun90() {
  clearTimers()
  view.stage90 = 1
  view.lap = 0
  view.run90 = { ...createRun90(), easy: false, extended: false }
  view.ninety = createNinety()
  view.finalScore = 0
  view.game = createGame90(1, 0)
  view.paused = false
  view.peeking = false
  view.started = false
  view.pendingAdvance = false
  view.waiting = true
  view.finished = false
  share.hide()
  deal()
  showCover('start')
}

function begin90() {
  coverBox.hidden = true
  view.waiting = false
  view.started = true
  view.run90.easy = shell.isEasy()
  view.run90.extended = view.run90.easy
  view.ninety = createNinety(view.run90.easy ? Math.round(90_000 * 1.35) : 90_000)
  startNinety(view.ninety, performance.now())
  logEvent('start')
  Sound.play('go')
  peek(peekSecs(view.stage90)) // 미리 보기도 시계 안 - 총 90초 상한을 지킨다
}

// 모든 카드를 앞면으로 보여 주며 초를 센다. 다 세면 덮는다
function peek(left) {
  view.peekLeft = left
  view.peeking = left > 0
  if (view.peeking) {
    note(t('잘 봐 두세요 - {n}초 뒤에 덮습니다', { n: left }))
    view.peekTimer = setTimeout(() => peek(left - 1), 1000)
  } else {
    note(hintLine())
  }
  render()
}

const hintLine = () => {
  if (is90()) return t('{n}단계 - 같은 그림 두 장을 찾으세요', { n: view.stage90 })
  const best = bests[pref.stage]
  return best
    ? t('{n}단계 최고 기록 {time} · 최소 {tries}번', { n: pref.stage, time: formatTime(best.ms), tries: best.tries })
    : t('{n}단계 - 첫 기록을 남겨 보세요', { n: pref.stage })
}

/* ---------- 90초 덮개: 눌러서 시작 · 끝 ---------- */

// 판을 가리는 덮개. kind 'start' 눌러서 시작 · 'over' 90초 끝
function showCover(kind) {
  coverBox.dataset.kind = kind
  if (kind === 'start') {
    const best = store.read(BEST90_KEY, 0)
    $('#cover-title').textContent = t('90초 게임')
    $('#cover-sub').textContent = best
      ? `${t('1단계부터 90초 동안 짝을 찾아 점수를 모으세요')} · ${t('최고 {n}점', { n: num(best) })}`
      : t('1단계부터 90초 동안 짝을 찾아 점수를 모으세요')
    coverGo.textContent = t('눌러서 시작')
    note(t('90초 게임 - 누르면 미리 보기부터 시계가 돕니다'))
  } else {
    $('#cover-title').textContent = t('90초 끝!')
    $('#cover-sub').textContent = t('{score}점 · {n}단계까지 갔어요', { score: num(view.finalScore), n: view.stage90 })
    coverGo.textContent = t('한 번 더')
  }
  coverBox.hidden = false
  coverGo.focus({ preventScroll: true })
  render()
}

function coverAction() {
  if (coverBox.hidden) return
  if (coverBox.dataset.kind === 'start') begin90()
  else {
    newRun90()
    begin90()
  }
}

// 90초가 끝났다. 부분 진행까지 점수로 세고 90초 리그에 올린다 (여유모드는 글로벌 제외)
function finish90() {
  if (!view.run90 || view.finished) return
  view.finished = true
  view.pendingAdvance = false
  clearTimers()
  pauseNinety(view.ninety, performance.now())
  view.finalScore = finalScore90(view.run90)
  logEvent('finish')
  Sound.play('over')
  if (Sound.on) navigator.vibrate?.([60, 40, 60])
  if (view.finalScore > 0) celebrate(confetti, { duration: 1200 })
  const best = store.read(BEST90_KEY, 0)
  const isBest = view.finalScore > best
  if (isBest) store.write(BEST90_KEY, view.finalScore)
  note(
    t('90초 끝! {score}점, {n}단계까지 갔어요. 화면을 누르면 한 번 더', {
      score: num(view.finalScore),
      n: view.stage90,
    }) + (isBest ? ` - ${t('최고 기록')}` : ''),
  )
  share.show({
    mode: '90s',
    headline: t('{n}점', { n: num(view.finalScore) }),
    detail: t('{n}단계까지 · 짝 {m}개', { n: view.stage90, m: view.run90.matches }),
    shot: () => cardsShot(view.game),
  })
  if (view.finalScore >= SCORE90.pair) {
    // 여유모드로 늘린 판은 내 기기 기록만 (arrows·snake 와 같은 방식 - 켜진 채면 hall.offer 가 알아서 뺀다)
    if (view.run90.easy && !shell.isEasy()) {
      shell.saveLocalRank('90s', { score: view.finalScore, display: t('{n}점', { n: num(view.finalScore) }), label: t('여유모드') })
    } else hall.offer('90s', view.finalScore)
  }
  showCover('over')
}

/* ---------- 뒤집기 ---------- */

let matchStreak = 0 // 연습 연속 짝 (90초는 run90.streak)

function pickCard(i) {
  const game = view.game
  if (!game || view.paused || view.peeking || view.waiting || view.finished) return
  if (is90() && remainingMs(view.ninety, performance.now()) <= 0) {
    finish90()
    return
  }
  clearTimeout(view.hideTimer) // 틀린 두 장이 열려 있으면 flip() 이 먼저 덮는다
  const res = flip(game, i)
  if (res === 'none') return

  if (!is90()) {
    if (!view.started) {
      view.started = true
      matchStreak = 0
      logEvent('start')
    }
    startTimer(view.timer, Date.now()) // 이미 가고 있으면 그대로
  }

  if (res === 'match') {
    Sound.play('match')
    const streak = is90() ? view.run90.streak + 1 : matchStreak + 1
    if (is90()) scoreFlip90(view.run90, view.stage90, 'match', game.done)
    else matchStreak = streak
    if (streak >= 2) {
      popBadge(wrapBox, t('✈ {n}연속 짝!', { n: streak }), { tone: streak >= 4 ? 'coral' : 'gold' })
      shell.setTempo((shell.isEasy() ? 0.84 : 1) * Math.min(1.18, 1 + streak * 0.04))
    }
  } else if (res === 'miss') {
    if (is90()) scoreFlip90(view.run90, view.stage90, 'miss')
    else matchStreak = 0
    shell.setTempo(shell.isEasy() ? 0.84 : 1)
    Sound.play('miss')
    shakeEl(boardBox)
    view.hideTimer = setTimeout(() => {
      if (hideMiss(game)) render()
    }, HIDE_AFTER_MS)
  } else Sound.play('flip')

  render()
  if (game.done) {
    if (is90()) stageClear90()
    else finishPractice()
  }
}

// 90초 단계 클리어 - 잠깐 보여 주고 저절로 다음 단계 (5단계 뒤에는 5단계 재배열 반복)
function stageClear90() {
  logEvent('clear')
  celebrate(confetti, { duration: 900 })
  note(t('{n}단계 통과! +{bonus}점', { n: view.stage90, bonus: num(clearBonus90(view.stage90)) }))
  view.nextTimer = setTimeout(advance90, CLEAR90_MS)
}

function advance90() {
  if (view.finished) return
  if (view.paused) {
    view.pendingAdvance = true // 멈춘 동안 다음 판 미리 보기가 흘러가지 않게
    return
  }
  view.pendingAdvance = false
  if (view.stage90 >= MAX_STAGE) view.lap += 1
  else view.stage90 = nextStage90(view.stage90)
  view.game = createGame90(view.stage90, view.lap)
  deal()
  peek(peekSecs(view.stage90))
}

function finishPractice() {
  const game = view.game
  pauseTimer(view.timer, Date.now())
  const ms = timerMs(view.timer, Date.now())
  const n = pref.stage
  const next = Math.min(n + 1, MAX_STAGE)
  const old = bests[n]
  const fastest = !old || ms < old.ms
  const fewest = !old || game.tries < old.tries
  if (fastest || fewest) {
    bests[n] = { ms: fastest ? ms : old.ms, tries: fewest ? game.tries : old.tries }
    store.write(BEST_KEY, bests)
  }
  const praise = fastest && fewest ? t('시간·횟수 모두 최고 기록') : fastest ? t('최고 기록') : fewest ? t('최소 횟수 기록') : ''
  const count = t('{n}번', { n: game.tries })
  note([t('다 찾았어요! {time}', { time: formatTime(ms) }), praise ? `${count} - ${praise}` : count, t('곧 {n}단계', { n: next })].join(' · '))
  logEvent('clear')
  Sound.play('fanfare')
  celebrate(confetti, { duration: CELEBRATE_MS })
  share.show({
    mode: 'practice',
    headline: t('{n}단계 {time}', { n, time: formatTime(ms) }),
    detail: t('{n}번 뒤집어서', { n: game.tries }),
    shot: () => cardsShot(game),
  })
  // 연습은 순위에 오르지 않는다. '기록 공유'를 눌렀거나 그사이 다른 판을 골랐으면 넘기지 않는다
  view.nextTimer = setTimeout(() => {
    if (view.game === game && !view.holdNext && !is90()) newPractice(next)
  }, NEXT_AFTER_MS)
  render() // 시계가 멈췄으니 '잠깐 멈춤'을 끈다
}

// '기록 공유'를 누르면 연습에서 자동으로 다음 단계로 넘어가지 않는다 (공유하는 사이 판이 바뀌지 않게)
function holdForShare() {
  if (is90()) return
  view.holdNext = true
  clearTimeout(view.nextTimer)
  note(t('공유를 마치면 단계를 고르거나 다시를 누르세요'))
}

// 공유 카드에 넣을 판 - 카드 그림을 판 모양대로 (늘 밝은 바탕)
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
    ctx.strokeStyle = '#C46A4A'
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
  // 멈춤·90초 시작 전·끝난 뒤에는 판을 가린다
  boardBox.classList.toggle('paused', view.paused || view.waiting || view.finished)
  const missed = game.open.length === 2 ? new Set(game.open) : new Set()

  view.cards.forEach((card, i) => {
    const up = view.peeking || isFaceUp(game, i)
    card.classList.toggle('up', up)
    card.classList.toggle('got', game.matched[i])
    card.classList.toggle('miss', missed.has(i))
    card.disabled = game.matched[i] || view.peeking || view.waiting || view.finished
    const state = up ? t('그림 {n}', { n: game.cards[i] + 1 }) : t('뒤집힘')
    const label = t('{n}번 카드 {state}', { n: i + 1, state })
    card.setAttribute('aria-label', game.matched[i] ? `${label} · ${t('짝 찾음')}` : label)
  })

  statBox.textContent = is90()
    ? t('{n}단계 · 짝 {found}/{pairs}', { n: view.stage90, found: game.found, pairs: pairsOf(view.stage90) })
    : t('짝 {found}/{pairs} · {tries}번', { found: game.found, pairs: pairsOf(pref.stage), tries: game.tries })
  stageButtons.forEach((btn, k) => btn.classList.toggle('on', k + 1 === pref.stage))
  themeButtons.forEach((btn, k) => {
    btn.classList.toggle('on', THEMES[k].key === pref.theme)
    btn.disabled = is90() && view.started && !view.finished
  })
  pauseBtn.textContent = view.paused ? t('이어서 하기') : t('잠깐 멈춤')
  pauseBtn.disabled = is90() ? !view.started || view.finished : (!isRunning(view.timer) && !view.paused) || view.game.done
}

const note = (text) => {
  noteBox.textContent = text
}

/* ---------- 모드 ---------- */

function showMode() {
  for (const [m, btn] of Object.entries(modeBtns)) btn.setAttribute('aria-pressed', String(m === mode))
  ninetyBox.hidden = !is90()
  timerBox.hidden = is90()
  stageBox.hidden = is90() // 단계 고르기는 연습만 - 90초는 늘 1단계부터
  hallHere.hidden = false // 명예의 전당(90초 리그)은 두 모드 다 보여 준다
}

function setMode(next) {
  if (next === mode) return
  mode = next
  store.write(MODE_KEY, mode)
  hall.show('90s')
  if (is90()) newRun90()
  else newPractice(pref.stage)
}
modeBtns['90s'].addEventListener('click', () => setMode('90s'))
modeBtns.practice.addEventListener('click', () => setMode('practice'))

/* ---------- 타이머 ---------- */

function clockTick() {
  if (is90()) {
    const now = performance.now()
    const shown = view.finished ? view.finalScore : Math.max(0, view.run90?.score ?? 0)
    ninetyBar.update(view.ninety, now, t('{n}점', { n: num(shown) }))
    if (view.started && !view.finished && !view.paused && remainingMs(view.ninety, now) <= 0) finish90()
    return
  }
  const shown = formatTime(timerMs(view.timer, Date.now()))
  if (timerBox.textContent !== shown) timerBox.textContent = shown
}
;(function loop() {
  clockTick()
  setTimeout(loop, is90() && view.started && !view.finished ? 100 : 250)
})()

function togglePause() {
  if (!view.game || view.finished || view.waiting) return
  if (view.paused) {
    view.paused = false
    if (is90()) startNinety(view.ninety, performance.now())
    else startTimer(view.timer, Date.now())
    note(hintLine())
    if (view.peeking) peek(view.peekLeft) // 멈춘 동안 안 본 미리 보기를 이어서
    if (view.pendingAdvance) advance90()
  } else {
    if (is90() ? !view.started : !isRunning(view.timer)) return
    if (is90()) pauseNinety(view.ninety, performance.now())
    else pauseTimer(view.timer, Date.now())
    clearTimeout(view.peekTimer)
    view.paused = true
    note(t('멈춰 두었어요. 이어서 하기를 누르세요.'))
  }
  render()
}

document.addEventListener('visibilitychange', () => {
  // 다른 탭을 보는 동안 시계가 흐르지 않게 멈춘다 (판도 가려진다)
  if (!document.hidden || view.paused) return
  if (is90() ? view.started && !view.finished : isRunning(view.timer)) togglePause()
})

/* ---------- 버튼·자판 ---------- */

pauseBtn.addEventListener('click', togglePause)
newBtn.addEventListener('click', () => (is90() ? newRun90() : newPractice(pref.stage)))
bindSoundButton(soundBtn, Sound)
coverBox.addEventListener('click', coverAction)

window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return
  // 덮개가 떠 있으면 엔터·스페이스로 시작/한 번 더 (덮개 단추에 초점이 있으면 단추가 받는다)
  if (!coverBox.hidden && (e.code === 'Enter' || e.code === 'Space') && !e.target.closest?.('button')) {
    e.preventDefault()
    coverAction()
    return
  }
  if (e.code === 'KeyP') togglePause()
  if (e.code === 'KeyN') newBtn.click()
  if (e.code === 'KeyM') soundBtn.click()
})

/* ---------- 시작 ---------- */

hall.show('90s')
if (is90()) newRun90()
else newPractice(pref.stage)
// 광고는 처음부터 게임과 놀이 방법 사이에 둔다 (/js/ad.js)
mountAd()
