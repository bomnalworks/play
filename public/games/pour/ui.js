// 봄날 물감 퍼즐 - 화면·입력·소리 (규칙은 logic.js)
//
// 메인 모드는 90초: 1단계부터 전체 90초 카운트다운(js/ninety.js) 안에 단계를 이어 풀고,
// 점수(부분 진행 포함)로 90초 리그 순위를 겨룬다. 기존 보통 모드는 연습(순위 제외)으로 남는다.
// 연습 단계와 하던 판, 최고 기록, 무늬 설정은 이 브라우저(localStorage)에만 남는다.
import { track, store } from '../../js/browser.js'
import { createSound, bindSoundButton, FANFARE, GO, TIME_UP } from '../../js/sound.js'
import { celebrate, calm } from '../../js/celebrate.js'
import { mountAd } from '../../js/ad.js'
import { createShare } from '../../js/share.js'
import { createHall } from '../../js/scores.js'
import { createShell } from '../../js/shell.js'
import { shakeEl } from '../../js/fx.js'
import { makeT, num } from '../../js/lang.js'
import * as dicts from './strings.js'
import { createNinety, startNinety, pauseNinety, remainingMs, mountNinetyBar } from '../../js/ninety.js'
import {
  CAP, MAX_LEVEL, levelSpec, levelSpec90, createGame, createGame90, restart, restart90, pour, undo, addTube, useHint, hasMove, tubeDone,
  snapshot, freshSnapshot, restore, prepare, prepare90, SCORE90, progress90, clearBonus90, total90,
} from './logic.js'

// 연습(기존 보통) 모드만 단계를 이어 간다. 90초 모드는 늘 1단계부터 새로 시작한다
const SAVE_KEY = 'bomnal-pour-save-v1'
// 연습에서 깬 가장 높은 단계 - 1단계부터 다시 해도 남는다
const BEST_KEY = 'bomnal-pour-best-v1'
// 90초 최고 점수 (이 브라우저)
const BEST90_KEY = 'bomnal-pour-90-best-v1'
const MODE_KEY = 'bomnal-pour-mode-v1'
const SOUND_KEY = 'bomnal-pour-sound-v1'
const MARKS_KEY = 'bomnal-pour-marks-v1'
const END_MS = 900 // 통과하고 이만큼 지나면 통과 화면이 뜨고, 그때부터 눌러서 넘어간다 (누르던 손 때문에 바로 넘어가지 않게)
const AGAIN_MS = 2500 // 하던 판에서 '다시'를 한 번 누르면 이만큼 기다리며 한 번 더 누르길 받는다
const HINT_MS = 2600 // 힌트 관이 빛나는 시간
const POUR_MS = 620 // 붓는 움직임 (가서 기울이기 → 붓기 → 돌아오기)
const LIFT_MS = 110 // 고른 관이 들리는 시간
const SHAKE_MS = 320

// 화면 배치 (논리 좌표 - 캔버스 360×468. 실제 크기는 CSS 가 정한다)
const W = 360
const H = 468
const PAD = 14
const ROW_GAP = 46
const TILT = 1.05 // 부을 때 기울이는 각도 (라디안, 60도쯤)

// 물감 12색 - 테라코타·짙은 초록(봄날웍스 브랜드)을 첫 색으로, 나머지는 저채도로 맞춘다
const COLORS = ['#C46A4A', '#2F4A3C', '#B9974F', '#5B7A99', '#7D6B91', '#B76E79', '#4E7E7A', '#8A6D4B', '#7A7A72', '#3E4A5A', '#9AA65C', '#A65A3A']
// 색마다 밝은지 - 무늬를 어두운 색으로 찍을지 밝은 색으로 찍을지
const BRIGHT = COLORS.map((hex) => {
  const v = parseInt(hex.slice(1), 16)
  return ((v >> 16) & 255) * 0.299 + ((v >> 8) & 255) * 0.587 + (v & 255) * 0.114 > 150
})
const FONT = 'Pretendard, "Malgun Gothic", sans-serif'

const LIGHT = { glass: '#8f8173', glassFill: 'rgba(255, 255, 255, 0.55)', shine: 'rgba(255, 255, 255, 0.6)', hidden: '#c9bfb0', hiddenInk: '#6b5f55', ink: '#3a322c', soft: '#6b5f55', shade: 'rgba(250, 243, 227, 0.94)', gold: '#b85c38', glow: 'rgba(196, 106, 74, 0.55)', cork: '#9a7a62', line: '#cfc2ad' }
const DARK = { glass: '#b5a99a', glassFill: 'rgba(255, 255, 255, 0.07)', shine: 'rgba(255, 255, 255, 0.25)', hidden: '#4a4038', hiddenInk: '#b5a99a', ink: '#ede6da', soft: '#b5a99a', shade: 'rgba(30, 26, 22, 0.9)', gold: '#e0b35a', glow: 'rgba(224, 179, 90, 0.6)', cork: '#c9a77c', line: '#4a4038' }
// 어둡게/밝게 단추(js/theme.js)가 <html> 에 dark 를 붙이고 뗀다
const isDark = () => document.documentElement.classList.contains('dark')
let LOOK = isDark() ? DARK : LIGHT

const TUNES = {
  pick: [[523, 0.04, 0]],
  pour: [[392, 0.05, 0], [494, 0.05, 70], [587, 0.06, 140], [698, 0.07, 210]],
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
let ctx = canvas.getContext('2d') // 공유 카드에 넣을 판을 따로 그릴 때 잠깐 바꿔 낀다 (boardShot)
const confetti = $('#confetti')
const levelBox = $('#level')
const movesBox = $('#moves')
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
const ninetyBox = $('#ninety')
const ninetyBar = mountNinetyBar(ninetyBox)

const Sound = createSound(SOUND_KEY, TUNES)
const share = createShare({ wrap: canvas.parentElement, game: t('봄날 물감 퍼즐'), path: '/games/pour/' })
// 명예의 전당: 90초 리그('90s' 판)만 쓴다. 연습은 순위 제외, 여유모드(+35% 시간)도 글로벌 순위 제외
const hall = createHall('pour')
// 90초 한 판 상태. banked: 통과 단계에서 확정된 점수, penalties: 도움 벌점 합(양수)
let run90 = null
let ninety = createNinety()
let started = false
// 메인 모드는 90초. 예전 보통·전문가로 저장돼 있던 사람은 90초부터 보고, 고른 모드는 기억한다
let mode = store.read(MODE_KEY, '90s') === 'practice' ? 'practice' : '90s'
const shell = createShell({
  gameId: 'pour',
  onAccessibilityChange: (state) => {
    if (!state.easyMode || mode !== '90s' || !started || !run90 || run90.finished || run90.extended) return
    ninety.durationMs = Math.round(ninety.durationMs * 1.35)
    run90.easy = true
    run90.extended = true
  },
})
let marks = store.read(MARKS_KEY, false) === true
const is90 = () => mode === '90s'
// 방문 통계 이벤트 - 90초 모드는 이름에 90 을 넣는다 (pour_90_start / pour_start …)
const logEvent = (name) => track(is90() ? `pour_90_${name}` : `pour_${name}`)

function loadPractice() {
  const saved = store.read(SAVE_KEY, null)
  return restore(saved) ?? createGame(saved?.level ?? 1)
}
// 주소에 ?level=20 처럼 붙이면 그 단계부터 새로 시작한다 (해 보기·공유용). 한 번 쓰면 주소에서 level 만 지운다
const params = new URLSearchParams(location.search)
const asked = Number(params.get('level'))
const jumped = Number.isInteger(asked) && asked >= 1 && asked <= MAX_LEVEL // 그러면 '이어서 할까요?'를 묻지 않는다
if (params.has('level')) {
  params.delete('level')
  const rest = params.toString()
  history.replaceState(null, '', location.pathname + (rest ? `?${rest}` : '') + location.hash)
}
// 저장된 단계보다 낮은 단계 링크는 '체험' - 저장된 단계를 넘어설 때까지 저장하지 않는다 (하던 단계를 지우지 않게)
// 단계 링크(?level=)는 연습 모드로 연다. 90초 모드는 늘 1단계부터라 링크 단계를 받지 않는다
if (jumped) mode = 'practice'
const savedLevel = store.read(SAVE_KEY, null)?.level ?? 1
let trial = jumped && savedLevel > asked
let game = is90() ? createGame90(1) : jumped ? createGame(asked) : loadPractice()

// 90초 시계: '눌러서 시작'으로 판을 가리고, 누른 때부터 잰다 (탭을 가리면 멈춘다)
let pendingNextAt = 0
let pendingRestartAt = 0
let finalScore = 0

let rects = [] // 관마다 { x, y, w, h } (y 는 입구) - 관 수가 바뀌면 다시 잰다
let unit = 0 // 물감 한 칸 높이
let perRow = 1
let sel = -1 // 들린 관
let selAt = 0
let cursor = -1 // 자판으로 고른 관
let anim = null // 붓는 중 { from, to, color, amount, t0 }
let shakes = new Map() // 관 → 흔들기 시작 시각
let corks = new Map() // 끝난 관 → 마개가 내려앉기 시작한 시각
let fx = [] // 지나가는 글자 { kind: 'text'|'banner', … }
let hintAt = null // { from, to, t0 }
let stuck = false // 부을 곳이 하나도 없다
let endAt = 0
let againUntil = 0
let dirty = true
let wasMoving = false

/* ---------- 배치 ---------- */

// 관이 6개까지는 한 줄, 그보다 많으면 두 줄 (윗줄이 하나 더 많거나 같다)
function layout() {
  const n = game.tubes.length
  const lines = n <= 6 ? 1 : 2
  perRow = Math.ceil(n / lines)
  const slot = (W - PAD * 2) / perRow
  const w = Math.min(46, slot * 0.64)
  unit = Math.min(lines === 1 ? 58 : 38, w * 1.2)
  const h = unit * CAP + unit * 0.5 // 입구 위 여유 반 칸
  const total = lines * h + (lines - 1) * ROW_GAP
  const top = (H - total) / 2 + 12 // 들린 관·힌트 표시가 위로 나갈 자리
  rects = []
  for (let i = 0; i < n; i++) {
    const line = i < perRow ? 0 : 1
    const inLine = line === 0 ? Math.min(perRow, n) : n - perRow
    const k = line === 0 ? i : i - perRow
    const left = (W - slot * inLine) / 2
    rects.push({ x: left + slot * k + (slot - w) / 2, y: top + line * (h + ROW_GAP), w, h, slot })
  }
  dirty = true
}

// 누른 자리의 관. 관 둘레(칸 너비, 위아래 조금 더)를 넉넉히 받는다.
// 두 줄이면 윗줄 아래 여유와 아랫줄 위 여유가 겹칠 수 있어, 겹친 곳에서는 위아래로 더 가까운 관을 고른다
function tubeAt(x, y) {
  let best = -1
  let bestGap = Infinity
  for (let i = 0; i < rects.length; i++) {
    const r = rects[i]
    const pad = (r.slot - r.w) / 2
    if (x < r.x - pad || x > r.x + r.w + pad || y < r.y - unit * 1.2 || y > r.y + r.h + unit * 0.5) continue
    const gap = y < r.y ? r.y - y : y > r.y + r.h ? y - r.y - r.h : 0 // 관 몸통에서 위아래로 떨어진 거리
    if (gap < bestGap) {
      best = i
      bestGap = gap
    }
  }
  return best
}

function toLogical(e) {
  const box = canvas.getBoundingClientRect()
  return [((e.clientX - box.left) / box.width) * W, ((e.clientY - box.top) / box.height) * H]
}

/* ---------- 놀이 ---------- */

const asking = () => !askBox.hidden // '이어서 할까요?' 창이 떠 있다 - 그동안은 그 창의 버튼만 받는다

// 붓는 움직임이 남아 있으면 바로 끝낸다 (다음 손을 기다리게 하지 않는다)
function finishAnim() {
  anim = null
}

function proceed() {
  if (is90() && run90?.finished) {
    if (performance.now() - endAt > END_MS) newRun90()
    return true
  }
  if (game.won) {
    if (is90()) advance90()
    else if (performance.now() - endAt > END_MS) nextLevel()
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
  say(t('시작! {s}초 동안 물감을 모아 점수를 모으세요', { s: Math.round(ninety.durationMs / 1000) }))
  dirty = true
}

const playing = () => started && !game.won && !(is90() && run90?.finished) && !asking()
const score90Now = () => (run90 ? total90(run90.banked, run90.penalties, game.won ? null : game) : 0)

const canRescue = () => (game.undos > 0 && game.history.length > 0) || game.extra > 0

function tapTube(i) {
  if (asking() || proceed()) return
  finishAnim()
  hintAt = null
  const now = performance.now()
  if (i < 0) {
    // 관 아닌 곳을 누르면 든 관을 내려놓는다
    sel = -1
    dirty = true
    return
  }
  if (sel === -1) {
    if (!game.tubes[i].length || tubeDone(game, i)) return shake(i, now)
    return lift(i, now)
  }
  if (sel === i) {
    sel = -1
    dirty = true
    return
  }
  const from = sel
  const res = pour(game, from, i)
  if (!res) {
    // 못 붓는 관: 그 관도 집을 수 있으면 그쪽으로 바꿔 든다, 아니면 흔든다
    if (game.tubes[i].length && !tubeDone(game, i)) return lift(i, now)
    sel = -1
    return shake(i, now)
  }
  sel = -1
  if (game.moves === 1 && (!is90() || game.level === 1)) logEvent('start')
  anim = calm() ? null : { from, to: i, color: res.color, amount: res.amount, t0: now }
  Sound.play('pour')
  const settle = calm() ? 0 : POUR_MS * 0.75
  if (res.done) {
    corks.set(i, now + settle)
    setTimeout(() => Sound.play('done'), settle)
    const doneCount = game.tubes.filter((_, idx) => tubeDone(game, idx)).length
    shell.setTempo((shell.isEasy() ? 0.84 : 1) * Math.min(1.16, 1 + doneCount * 0.02))
    const r = rects[i]
    // 관이 완성되면 종이 비행기 스탬프. 90초에서는 시간 대신 점수를 더한다
    const text = is90() ? t('✈ +{n}점', { n: SCORE90.tube }) : '✈ ✓'
    fx.push({ kind: 'text', t0: now + settle, dur: 900, x: r.x + r.w / 2, y: r.y - unit * 0.9, text }) // 마개 위로
  }
  if (game.won) win(now + settle)
  else {
    stuck = !hasMove(game)
    if (stuck && is90() && !canRescue()) {
      pendingRestartAt = now + settle + 900
      say(t('막혔어요. 같은 판을 처음부터 다시 합니다'))
    } else say(stuck ? t('더 부을 곳이 없어요. 되돌리거나 관을 더하세요') : t('{n}칸 부었어요', { n: res.amount }))
  }
  showBar()
  save()
  dirty = true
}

function lift(i, now) {
  sel = i
  selAt = now
  Sound.play('pick')
  say(t('{n}번 관을 들었어요. 부을 관을 고르세요', { n: i + 1 }))
  dirty = true
}

function shake(i, now) {
  shakes.set(i, now)
  shakeEl(canvas)
  Sound.play('bad')
  if (Sound.on) navigator.vibrate?.(30)
  say(tubeDone(game, i) ? t('다 채운 관이에요') : game.tubes[i].length ? t('여기에는 부을 수 없어요') : t('빈 관이에요'))
  dirty = true
}

function doUndo() {
  if (!playing()) return
  finishAnim()
  const res = undo(game)
  if (!res) {
    if (game.history.length && game.undos <= 0) say(t('되돌리기를 다 썼어요'))
    return
  }
  if (is90()) {
    run90.penalties += SCORE90.help
    run90.stagePerfect = false
  }
  pendingRestartAt = 0
  sel = -1
  hintAt = null
  corks.delete(res.to)
  stuck = !hasMove(game)
  Sound.play('undo')
  say(t('한 수 되돌렸어요. 되돌리기 {n}번 남음', { n: game.undos }))
  showBar()
  save()
  dirty = true
}

function doAdd() {
  if (!playing() || !addTube(game)) return
  if (is90()) {
    run90.penalties += SCORE90.help
    run90.stagePerfect = false
  }
  pendingRestartAt = 0
  finishAnim()
  sel = -1
  hintAt = null
  stuck = false
  layout()
  Sound.play('add')
  say(t('빈 관을 하나 더 놓았어요'))
  showBar()
  save()
}

function doHint() {
  if (!playing()) return
  if (game.maxHints === 0) return say(t('이 단계는 힌트가 없어요'))
  finishAnim()
  const res = useHint(game)
  if (!res) return
  const now = performance.now()
  if (res.stuck) {
    const text = res.aborted ? t('길을 못 찾았어요') : t('이대로는 안 풀려요')
    fx.push({ kind: 'banner', t0: now, dur: 1800, text, sub: game.extra > 0 ? t('되돌리거나 관을 더해 보세요') : t('되돌려 보세요') })
    say(t('{text}. 되돌려 보세요 (힌트는 줄지 않았어요)', { text }))
    dirty = true
    return
  }
  if (is90()) {
    run90.penalties += SCORE90.help
    run90.stagePerfect = false
  }
  sel = -1
  hintAt = { ...res, t0: now }
  Sound.play('hint')
  say(t('{from}번 관을 {to}번 관에 부어 보세요', { from: res.from + 1, to: res.to + 1 }))
  showBar()
  save()
  dirty = true
}

function win(at) {
  endAt = at
  sel = -1
  stuck = false
  logEvent('clear')
  const perfect = game.hints === game.maxHints && game.added === 0 && game.undos === game.maxUndos
  if (is90()) {
    const bonus = clearBonus90(game.level, perfect && run90.stagePerfect)
    run90.banked += progress90(game) + bonus
    pendingNextAt = at
    setTimeout(() => Sound.play('clear'), Math.max(0, at - performance.now()) + 120)
    fx.push({ kind: 'text', t0: at, dur: 1000, x: W / 2, y: H - 40, text: t('{n}단계 통과! +{bonus}점', { n: game.level, bonus }) })
    say(t('{n}단계 통과! 다음 단계로 갑니다', { n: game.level }))
    return
  }
  const best = store.read(BEST_KEY, 0)
  if (!(best >= game.level)) store.write(BEST_KEY, game.level)
  fx.push({ kind: 'banner', t0: at + 150, dur: 1300, text: perfect ? t('완벽해요!') : t('통과!') })
  setTimeout(() => {
    Sound.play('clear')
    if (perfect) celebrate(confetti, { duration: 900 })
  }, Math.max(0, at - performance.now()) + 180)
  say(t('{n}단계 통과! {moves}번 부었어요. 화면을 누르면 다음 단계', { n: game.level, moves: game.moves }))
}

// 90초가 끝났다. 부분 진행까지 점수로 세고 90초 리그에 올린다 (여유모드는 글로벌 제외)
function finish90(now) {
  run90.finished = true
  pendingNextAt = 0
  pendingRestartAt = 0
  sel = -1
  anim = null
  hintAt = null
  stuck = false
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
  if (finalScore >= SCORE90.tube) {
    if (run90.easy && !shell.isEasy()) {
      shell.saveLocalRank('90s', { score: finalScore, display: t('{n}점', { n: num(finalScore) }), label: t('여유모드') })
    } else hall.offer('90s', finalScore)
  }
  showBar()
  dirty = true
}

// 이 단계부터 바뀌는 규칙 - 단계 규칙을 바로 앞 단계와 견줘서 찾는다
function news(level) {
  if (level <= 1) return ''
  const spec = is90() ? levelSpec90 : levelSpec
  const now = spec(level)
  const before = spec(level - 1)
  const changes = []
  if (now.extra !== before.extra) changes.push(now.extra ? t('관 더하기 {n}번', { n: now.extra }) : t('관 더하기 없음'))
  if (now.undos !== before.undos) changes.push(t('되돌리기 {n}번', { n: now.undos }))
  if (now.hints !== before.hints) changes.push(now.hints ? t('힌트 {n}번', { n: now.hints }) : t('힌트 없음'))
  if (!is90() && before.tries > 1 && now.tries > before.tries) changes.push(t('더 엉킨 판'))
  if (changes.length) return changes.join(' · ')
  if (now.hidden && !before.hidden) return t('맨 위 칸만 보여요')
  if (now.colors !== before.colors) return t('색이 {n}가지예요', { n: now.colors })
  return ''
}

function announce() {
  if (!started || is90()) return
  const sub = news(game.level)
  if (!sub && !game.hidden) return
  fx.push({ kind: 'banner', t0: performance.now() + 150, dur: sub ? 1900 : 1200, text: game.hidden ? t('가린 판') : t('{n}단계', { n: game.level }), sub })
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
    else if (game.moves > 0) restartStage90()
    return
  }
  start(restart(game))
  say(t('{n}단계 처음부터', { n: game.level }))
}

const sayLevel = () => say(t('{n}단계', { n: game.level }))

function start(next, { keepStarted = false } = {}) {
  game = next
  share.hide()
  started = keepStarted ? started : !is90()
  pendingNextAt = 0
  pendingRestartAt = 0
  sel = -1
  cursor = -1
  anim = null
  shakes = new Map()
  corks = new Map()
  for (let i = 0; i < game.tubes.length; i++) if (tubeDone(game, i)) corks.set(i, 0)
  fx = []
  hintAt = null
  stuck = !game.won && !hasMove(game)
  endAt = 0
  againUntil = 0
  againBtn.textContent = t('다시')
  layout()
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

// 연습 다 푼 판은 다음 단계로 저장한다. 90초 모드는 저장하지 않는다 (늘 1단계부터)
function save() {
  if (is90()) return
  if (trial) {
    if ((game.won ? game.level + 1 : game.level) <= savedLevel) return
    trial = false
  }
  if (game.won) store.write(SAVE_KEY, freshSnapshot(game.level + 1))
  else store.write(SAVE_KEY, snapshot(game))
}

function setMode(next) {
  if (next === mode) return
  if (!is90()) save()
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
  for (const [m, btn] of Object.entries(modeBtns)) btn.setAttribute('aria-pressed', String(m === mode))
  ninetyBox.hidden = !is90()
}

document.addEventListener('visibilitychange', () => {
  if (!is90() || !started || run90?.finished) return
  if (document.hidden) pauseNinety(ninety, performance.now())
  else startNinety(ninety, performance.now())
})

/* ---------- 다시 왔을 때: 지난번 단계부터 이어서 할지 묻기 ---------- */

function askResume() {
  if (is90() || game.level <= 1) return false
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
  tapTube(tubeAt(x, y))
})

againBtn.addEventListener('click', () => {
  if (asking()) return
  const now = performance.now()
  // 몇 수 둔 판은 한 번 더 눌러야 처음부터 (잘못 눌러 판을 날리지 않게)
  if (started && game.moves > 0 && !game.won && !(is90() && run90?.finished) && now > againUntil) {
    againUntil = now + AGAIN_MS
    againBtn.textContent = t('한 번 더')
    setTimeout(() => {
      if (performance.now() >= againUntil) againBtn.textContent = t('다시')
    }, AGAIN_MS)
    return
  }
  retry()
})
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
  const n = game.tubes.length
  const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: perRow, ArrowUp: -perRow }[e.code]
  if (step && playing()) {
    e.preventDefault() // 화면이 밀리지 않게
    cursor = cursor === -1 ? Math.max(0, sel) : (((cursor + step) % n) + n) % n
    say(game.tubes[cursor].length ? t('{n}번 관', { n: cursor + 1 }) : t('{n}번 관, 비었어요', { n: cursor + 1 }))
    dirty = true
    return
  }
  if (e.code === 'Escape') {
    sel = -1
    dirty = true
  }
  if ((e.code === 'Enter' || e.code === 'Space') && !onControl) {
    e.preventDefault()
    if (proceed()) return
    if (cursor === -1) cursor = 0
    tapTube(cursor)
  }
})

function showBar() {
  levelBox.textContent = [t('{n}단계', { n: game.level }), game.hidden && t('가린 판')].filter(Boolean).join(' · ')
  movesBox.textContent = t('{n}번', { n: game.moves })
  undoBtn.textContent = t('되돌리기 {n}', { n: game.undos })
  const off = !playing()
  undoBtn.disabled = off || game.undos <= 0 || !game.history.length
  addBtn.textContent = t('관 더하기 {n}', { n: game.extra })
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

// 시험관 모양 (0, 0 이 입구 왼쪽, 바닥은 둥글다)
function glassPath(w, h) {
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(0, h - w / 2)
  ctx.arc(w / 2, h - w / 2, w / 2, Math.PI, 0, true)
  ctx.lineTo(w, 0)
}

const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
const clamp01 = (t) => Math.max(0, Math.min(1, t))

// 색마다 다른 무늬 (색이 헷갈리는 사람을 위해). (x, y) 가운데, s 크기
function drawMark(c, x, y, s) {
  ctx.fillStyle = BRIGHT[c] ? 'rgba(40, 30, 20, 0.55)' : 'rgba(255, 255, 255, 0.8)'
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
    case 9: ctx.arc(x - s * 0.35, y, s * 0.26, 0, Math.PI * 2); ctx.arc(x + s * 0.35, y, s * 0.26, 0, Math.PI * 2); ctx.fill(); break // 점 둘
    case 10: ctx.moveTo(x - s * 0.6, y); ctx.lineTo(x + s * 0.6, y); ctx.stroke(); break // 빼기
    default: ctx.moveTo(x - s * 0.6, y - s * 0.3); ctx.lineTo(x + s * 0.6, y - s * 0.3); ctx.moveTo(x - s * 0.6, y + s * 0.3); ctx.lineTo(x + s * 0.6, y + s * 0.3); ctx.stroke() // 같음표
  }
}

/**
 * 관 하나를 (0, 0) 기준으로 그린다. units 는 바닥부터의 색, extra 는 그 위에 얹힌 물감 { color, amount(칸, 소수 가능) },
 * hide 는 바닥에서 가린 칸 수
 */
function drawTube(w, h, units, extra, hide) {
  // 유리 안쪽
  glassPath(w, h)
  ctx.fillStyle = LOOK.glassFill
  ctx.fill()
  // 물감 (유리 모양으로 자른다)
  ctx.save()
  glassPath(w, h)
  ctx.clip()
  const bottom = h
  units.forEach((c, k) => {
    const y = bottom - (k + 1) * unit
    const hiddenUnit = k < hide
    ctx.fillStyle = hiddenUnit ? LOOK.hidden : COLORS[c]
    ctx.fillRect(-1, y - 0.5, w + 2, unit + (k === 0 ? w : 1)) // 바닥 칸은 둥근 바닥까지
    if (hiddenUnit) {
      ctx.fillStyle = LOOK.hiddenInk
      ctx.font = `700 ${Math.round(unit * 0.42)}px ${FONT}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('?', w / 2, y + unit / 2 + 1)
    } else if (marks) drawMark(c, w / 2, y + unit / 2, Math.min(w, unit) * 0.28)
  })
  if (extra && extra.amount > 0.001) {
    const base = units.length
    const y = bottom - (base + extra.amount) * unit
    ctx.fillStyle = COLORS[extra.color]
    ctx.fillRect(-1, y, w + 2, extra.amount * unit + (base === 0 ? w : 0.5))
    if (marks && extra.amount > 0.6) for (let k = 0; k < Math.floor(extra.amount); k++) drawMark(extra.color, w / 2, bottom - (base + k + 0.5) * unit, Math.min(w, unit) * 0.28)
  }
  // 칸 사이 가는 금 (같은 색끼리는 긋지 않는다)
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.12)'
  ctx.lineWidth = 1
  for (let k = 1; k < units.length; k++) {
    if (units[k] === units[k - 1] && k >= hide) continue
    ctx.beginPath()
    ctx.moveTo(0, bottom - k * unit)
    ctx.lineTo(w, bottom - k * unit)
    ctx.stroke()
  }
  // 유리 빛
  ctx.fillStyle = LOOK.shine
  ctx.fillRect(w * 0.16, unit * 0.3, Math.max(2, w * 0.1), h - unit * 0.3 - w * 0.55)
  ctx.restore()
  // 유리 테두리와 입구 테
  glassPath(w, h)
  ctx.strokeStyle = LOOK.glass
  ctx.lineWidth = 2
  ctx.stroke()
  roundRect(-3, -3, w + 6, 5, 2.5)
  ctx.fillStyle = LOOK.glass
  ctx.fill()
}

function drawBoard(now) {
  const pouring = anim && now - anim.t0 < POUR_MS ? anim : null
  rects.forEach((r, i) => {
    if (pouring && i === pouring.from) return // 붓는 관은 맨 위에 따로 그린다
    let units = game.tubes[i]
    let extra = null
    if (pouring && i === pouring.to) {
      const q = clamp01(((now - pouring.t0) / POUR_MS - 0.25) / 0.5)
      units = units.slice(0, units.length - pouring.amount)
      extra = { color: pouring.color, amount: pouring.amount * q }
    }
    let x = r.x
    let y = r.y
    if (i === sel) y -= unit * 0.7 * ease((now - selAt) / LIFT_MS)
    const sh = shakes.get(i)
    if (sh !== undefined) {
      const p = (now - sh) / SHAKE_MS
      if (p < 1) x += Math.sin(p * Math.PI * 6) * 5 * (1 - p)
    }
    ctx.save()
    ctx.translate(x, y)
    // 힌트: 부을 관과 받을 관이 금빛으로
    const hinting = hintAt && now - hintAt.t0 < HINT_MS && (i === hintAt.from || i === hintAt.to)
    if (hinting) {
      const pulse = 0.5 + 0.5 * Math.sin(((now - hintAt.t0) / 260) * Math.PI)
      glassPath(r.w, r.h)
      ctx.strokeStyle = LOOK.glow
      ctx.lineWidth = 6 + pulse * 4
      ctx.stroke()
    }
    drawTube(r.w, r.h, units, extra, game.hide[i])
    if (hinting && i === hintAt.to) {
      // 받을 관 위에 아래를 가리키는 세모
      const bob = Math.sin(((now - hintAt.t0) / 300) * Math.PI) * 3
      ctx.beginPath()
      ctx.moveTo(r.w / 2, -8 + bob)
      ctx.lineTo(r.w / 2 - 8, -20 + bob)
      ctx.lineTo(r.w / 2 + 8, -20 + bob)
      ctx.closePath()
      ctx.fillStyle = LOOK.gold
      ctx.fill()
    }
    // 끝난 관: 마개가 내려앉는다
    const cork = corks.get(i)
    if (cork !== undefined && tubeDone(game, i) && now >= cork) {
      const p = ease((now - cork) / 260)
      roundRect(r.w * 0.12, -unit * 0.42 - (1 - p) * 14, r.w * 0.76, unit * 0.42, 4)
      ctx.globalAlpha = p
      ctx.fillStyle = LOOK.cork
      ctx.fill()
      ctx.globalAlpha = 1
    }
    // 자판으로 고른 관: 아래 밑줄
    if (i === cursor && document.activeElement === canvas) {
      roundRect(0, r.h + 8, r.w, 4, 2)
      ctx.fillStyle = LOOK.ink
      ctx.fill()
    }
    ctx.restore()
  })
  if (pouring) drawPouring(now, pouring)
}

// 붓는 관: 받을 관 입구 위로 가서 기울이고, 물감이 줄줄 흐른 뒤 돌아온다
function drawPouring(now, a) {
  const p = (now - a.t0) / POUR_MS
  const go = ease(p / 0.25) * (1 - ease((p - 0.8) / 0.2))
  const q = clamp01((p - 0.25) / 0.5)
  const src = rects[a.from]
  const dst = rects[a.to]
  const side = dst.x >= src.x ? 1 : -1 // 받을 관이 오른쪽이면 오른쪽으로 기울인다
  // 기울이는 쪽 입구 모서리를 받을 관 입구 위로 가져간다
  const lipX = side > 0 ? src.w : 0
  const homeX = src.x + lipX
  const homeY = src.y
  const aimX = dst.x + dst.w / 2 - side * 2
  const aimY = dst.y - unit * 0.9
  const px = homeX + (aimX - homeX) * go
  const py = homeY + (aimY - homeY) * go
  // 흐르는 물감 줄기
  if (q > 0 && q < 1) {
    const level = dst.y + dst.h - (game.tubes[a.to].length - a.amount + a.amount * q) * unit
    ctx.strokeStyle = COLORS[a.color]
    ctx.lineWidth = Math.max(3, dst.w * 0.16)
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(px, py)
    ctx.lineTo(dst.x + dst.w / 2, level)
    ctx.stroke()
  }
  ctx.save()
  ctx.translate(px, py)
  ctx.rotate(side * TILT * go)
  ctx.translate(-lipX, 0)
  drawTube(src.w, src.h, game.tubes[a.from], { color: a.color, amount: a.amount * (1 - q) }, game.hide[a.from])
  ctx.restore()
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
      roundRect(30, H / 2 - boxH / 2, W - 60, boxH, 16)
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
        ctx.font = `600 15px ${FONT}`
        ctx.fillText(f.sub, W / 2, H / 2 + 22)
      }
    }
    ctx.globalAlpha = 1
  }
}

// 화면 아래 작은 알약 글씨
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

// 판을 덮는 화면 (시작 전·통과·시간 끝): 큰 제목, 작은 설명, 누르라는 글자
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
  const fade = clamp01((since - END_MS) / 250)
  if (fade <= 0) return
  const ready = since > END_MS
  if (is90()) {
    const best = store.read(BEST90_KEY, 0)
    const note = best > finalScore
      ? t('{score}점 · {n}단계까지 · 최고 {best}점', { score: num(finalScore), n: game.level, best: num(best) })
      : t('{score}점 · {n}단계까지', { score: num(finalScore), n: game.level })
    return cover(fade, t('90초 끝!'), note, ready && t('눌러서 한 번 더'), LOOK.gold)
  }
  cover(fade, t('{n}단계 통과', { n: game.level }), clearNote(), ready && t('눌러서 다음 단계 →'), LOOK.gold)
}

// 연습 통과 화면·공유 카드의 한 줄: "41번 부어서 · 도움 없이"
function clearNote() {
  const used = { undos: game.maxUndos - game.undos, hints: game.maxHints - game.hints }
  const helped = [used.undos && t('되돌리기 {n}', { n: used.undos }), game.added && t('관 더하기'), used.hints && t('힌트 {n}', { n: used.hints })].filter(Boolean)
  return [t('{n}번 부어서', { n: game.moves }), ...(helped.length ? helped : [t('도움 없이')])].join(' · ')
}

// 공유 카드에 넣을 판: 덮개·글자 없이 다 채운 판만, 늘 밝은 색으로 (카드가 밝은 바탕이라)
function boardShot() {
  // 관이 있는 곳만 잘라 낸다 (판 둘레 빈 곳이 크면 카드에서 관이 작아진다). 위는 마개 자리까지
  const pad = 16
  const x0 = Math.max(0, Math.min(...rects.map((r) => r.x)) - pad)
  const y0 = Math.max(0, Math.min(...rects.map((r) => r.y)) - unit * 0.6 - pad)
  const x1 = Math.min(W, Math.max(...rects.map((r) => r.x + r.w)) + pad)
  const y1 = Math.min(H, Math.max(...rects.map((r) => r.y + r.h)) + pad)
  const cv = document.createElement('canvas')
  cv.width = Math.round((x1 - x0) * 2)
  cv.height = Math.round((y1 - y0) * 2)
  const keep = [ctx, LOOK, sel, cursor, hintAt]
  try {
    ctx = cv.getContext('2d')
    ctx.setTransform(2, 0, 0, 2, -x0 * 2, -y0 * 2)
    LOOK = LIGHT
    sel = cursor = -1
    hintAt = null
    ctx.fillStyle = '#fffdf8'
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0)
    drawBoard(performance.now() + 60000) // 움직임이 다 끝난 때로
  } finally {
    ;[ctx, LOOK, sel, cursor, hintAt] = keep // 그리다 실패해도 게임 화면은 원래 캔버스로
  }
  return cv
}

function draw(now) {
  ctx.clearRect(0, 0, W, H)
  if (!started) {
    const easy = shell.isEasy()
    const rules = easy
      ? t('여유모드 {s}초 · 순위 제외 · 1단계부터', { s: Math.round((90000 * 1.35) / 1000) })
      : t('1단계부터 · 단계 통과하면 바로 다음 판')
    cover(1, t('90초 게임'), rules, t('눌러서 시작'), LOOK.gold)
    const best = store.read(BEST90_KEY, 0)
    ctx.font = `600 13px ${FONT}`
    ctx.fillStyle = LOOK.soft
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(best ? t('최고 {best}점 · 관 완성 +{tube}점', { best: num(best), tube: SCORE90.tube }) : t('관 완성 +{tube}점, 통과 보너스까지', { tube: SCORE90.tube }), W / 2, H / 2 + 88)
    return
  }
  drawBoard(now)
  drawFx(now, 'text')
  if ((is90() && run90?.finished) || (!is90() && game.won)) drawEnd(now)
  else if (stuck) pill(t('부을 곳이 없어요 · 되돌리기나 관 더하기'), H - 36)
  else if (game.moves === 0 && game.level === 1 && sel === -1) pill(t('관을 누르고, 부을 관을 누르세요'), H - 36)
  drawFx(now, 'banner')
}

/* ---------- 돌리기 ---------- */

function frame(now) {
  if (!is90() && game.won && !share.shown && now - endAt > END_MS) {
    share.show({ mode: 'normal', headline: t('{n}단계 통과', { n: game.level }), detail: clearNote(), shot: boardShot })
  }
  if (is90()) {
    ninetyBar.update(ninety, now, t('{n}점', { n: num(run90?.finished ? finalScore : score90Now()) }))
    if (started && !run90.finished && remainingMs(ninety, now) <= 0) finish90(now)
    else if (pendingNextAt && now >= pendingNextAt) advance90()
    else if (pendingRestartAt && now >= pendingRestartAt) restartStage90()
  }
  if (anim && now - anim.t0 >= POUR_MS) anim = null
  if (fx.length) fx = fx.filter((f) => now - f.t0 < f.dur)
  for (const [i, t0] of shakes) if (now - t0 >= SHAKE_MS) shakes.delete(i)
  const hinting = hintAt && now - hintAt.t0 < HINT_MS
  if (hintAt && !hinting) hintAt = null
  const lifting = sel !== -1 && now - selAt < LIFT_MS
  const corking = [...corks.values()].some((t) => now >= t - 400 && now - t < 300)
  const ending = ((is90() && run90?.finished) || (!is90() && game.won)) && now - endAt < END_MS + 300
  // 움직이는 게 있으면 매번, 없으면 바뀐 때만 그린다. 움직임이 막 끝난 프레임도 한 번 더 그린다
  const moving = !!anim || fx.length > 0 || shakes.size > 0 || hinting || lifting || corking || ending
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
if (is90()) newRun90()
else {
  start(game)
  if (!jumped) askResume()
}
requestAnimationFrame(frame)
hall.show('90s')
mountAd()
