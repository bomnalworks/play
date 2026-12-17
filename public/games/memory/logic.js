// 봄날 짝맞추기 - 규칙만. DOM 이 없다 (테스트가 화면 없이 이 파일만 불러 돌린다)
//
// 카드 그림은 번호(0, 1, 2…)로만 다룬다. 번호를 어떤 그림으로 보일지는 화면(ui.js)이 정한다.
//
// 메인 모드는 90초 단계 러시: 1단계부터 전체 90초 카운트다운(ui.js, js/ninety.js) 안에
// 단계를 이어 가고(시간 이월, 미리 보기도 시계 안), 5단계를 깨면 5단계를 재배열해 반복한다.
// 카드 배치는 고정 씨앗이라 그림 묶음과 상관없이 전원에게 같다. 점수로 겨룬다 (아래 SCORE90).
// 기존 보통 모드는 연습(순위 제외)으로 남는다 - 연습은 판마다 새로 섞고 단계별 시간 기록을 남긴다.

// 단계마다 가로 칸 수 × 세로 줄 수. 폰 세로 화면에 맞게 가로를 짧은 쪽으로 둔다.
export const STAGES = [
  { cols: 2, rows: 2 },
  { cols: 3, rows: 4 },
  { cols: 4, rows: 5 },
  { cols: 5, rows: 6 },
  { cols: 6, rows: 7 },
]
export const MAX_STAGE = STAGES.length

// 미리 보기 시간(초) - 단계마다. 판이 커질수록 길게 보여 준다 (예전 고정 3초는 5단계에서 장식이었다)
export const PEEK_SECONDS = [2, 3, 4, 5, 6]
export const peekSeconds = (stage) => PEEK_SECONDS[clampStage(stage) - 1]

/** 90초 점수표. 시간 보너스는 없고 단계 클리어 점수가 그 몫을 한다 - 총 90초 상한 보장 */
export const SCORE90 = { pair: 100, clearPerStage: 200, streakStep: 25, streakMax: 100, miss: 15 }

/** 연속 streak 번째 짝에 더 붙는 보너스: 25×(연속−1), 상한 100 (2연속 +25 … 5연속부터 +100) */
export const streakBonus90 = (streak) => Math.min(SCORE90.streakMax, SCORE90.streakStep * Math.max(0, streak - 1))
/** 90초 단계 클리어 점수 */
export const clearBonus90 = (stage) => SCORE90.clearPerStage * clampStage(stage)
/** 90초에서 이 단계를 깨면 다음 단계 - 5단계 뒤에는 5단계를 재배열해 반복한다 */
export const nextStage90 = (stage) => Math.min(clampStage(stage) + 1, MAX_STAGE)

// 카드 그림 묶음. public/games/memory/cards/<key>/01.webp … 로 있다 (scripts/cut-cards.py 가 만든다).
// count 는 그 폴더의 그림 수 - tests/memory.test.js 가 실제 파일 수와 맞는지, 5단계에 모자라지 않은지 본다.
export const THEMES = [
  { key: 'cute', name: '아기자기', count: 29 },
  { key: 'teen', name: '학생', count: 25 },
  { key: 'old', name: '추억', count: 29 },
]
export const clampStage = (n) => Math.min(MAX_STAGE, Math.max(1, Math.round(Number(n)) || 1))
export const pairsOf = (stage) => (STAGES[stage - 1].cols * STAGES[stage - 1].rows) / 2

function shuffle(list, rng) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

/**
 * 한 판을 새로 돌린다. kinds 는 그림 가짓수 - 그중 필요한 만큼을 골라 짝으로 깐다.
 * open: 지금 앞면인데 아직 짝을 못 찾은 카드(최대 2장) · tries: 두 장을 뒤집어 본 횟수
 */
export function createGame(stage, kinds, rng = Math.random) {
  stage = clampStage(stage)
  const pairs = pairsOf(stage)
  if (kinds < pairs) throw new Error(`그림이 ${pairs}가지 필요한데 ${kinds}가지뿐이다`)
  const picked = shuffle([...Array(kinds).keys()], rng).slice(0, pairs)
  const cards = shuffle([...picked, ...picked], rng)
  return {
    stage,
    cols: STAGES[stage - 1].cols,
    rows: STAGES[stage - 1].rows,
    cards,
    matched: new Array(cards.length).fill(false),
    open: [],
    tries: 0,
    found: 0,
    done: false,
  }
}

// 같은 seed 면 어느 브라우저에서나 같은 순서로 나오는 난수 (mulberry32, snake 와 같은 방식)
export function seededRng(seed) {
  let s = seed >>> 0 || 1
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
  }
}

export const SEED90 = 0x90ca2d // 90초 카드 씨앗. 고정이라 전원에게 같은 배치

/**
 * 90초 판 하나. 그림 번호는 0부터 쌍 수만큼만 쓴다 - 어떤 그림 묶음을 골라도
 * 짝의 자리와 그림 번호가 같아 전원이 같은 조건이다 (묶음은 겉모습만 바꾼다).
 * lap: 5단계를 몇 번째로 다시 까는가 (0부터). lap 이 다르면 재배열된다.
 */
export function createGame90(stage, lap = 0) {
  stage = clampStage(stage)
  const pairs = pairsOf(stage)
  const rng = seededRng(SEED90 + stage * 7919 + Math.max(0, Math.floor(lap) || 0) * 104729)
  const faces = [...Array(pairs).keys()]
  const cards = shuffle([...faces, ...faces], rng)
  return {
    stage,
    lap: Math.max(0, Math.floor(lap) || 0),
    cols: STAGES[stage - 1].cols,
    rows: STAGES[stage - 1].rows,
    cards,
    matched: new Array(cards.length).fill(false),
    open: [],
    tries: 0,
    found: 0,
    done: false,
  }
}

/** 90초 한 판의 점수 상태. score 는 틀림 감점으로 음수가 될 수 있고, 최종 점수는 0에서 자른다 */
export const createRun90 = () => ({ score: 0, streak: 0, matches: 0, misses: 0, cleared: 0 })

/**
 * 90초에서 두 장을 뒤집은 결과(flip 의 'match'·'miss')를 점수에 반영한다. 이번에 얻은 점수를 돌려준다.
 * 짝 100 + 연속 보너스, 단계를 다 찾으면(done) 클리어 200×단계 추가. 틀리면 −15, 연속은 끊긴다.
 */
export function scoreFlip90(run, stage, result, done = false) {
  if (result === 'match') {
    run.streak += 1
    run.matches += 1
    let gain = SCORE90.pair + streakBonus90(run.streak)
    if (done) {
      gain += clearBonus90(stage)
      run.cleared += 1
    }
    run.score += gain
    return gain
  }
  if (result === 'miss') {
    run.streak = 0
    run.misses += 1
    run.score -= SCORE90.miss
    return -SCORE90.miss
  }
  return 0
}

/** 90초 최종 점수 - 부분 진행까지 세되 0 아래로는 안 내려간다 */
export const finalScore90 = (run) => Math.max(0, run.score)

/** 틀린 두 장이 앞면으로 남아 있으면 덮는다. 덮은 게 있으면 true. */
export function hideMiss(game) {
  if (game.open.length < 2) return false
  game.open = []
  return true
}

/**
 * i 번 카드를 뒤집는다.
 * 'none' 못 뒤집음 · 'first' 첫 장 · 'match' 짝을 찾음 · 'miss' 두 장이 다름(앞면으로 남는다)
 * 틀린 두 장이 열려 있을 때 다른 카드를 누르면 둘을 먼저 덮고 그 카드를 첫 장으로 연다.
 */
export function flip(game, i) {
  if (game.done || i < 0 || i >= game.cards.length || game.matched[i]) return 'none'
  hideMiss(game) // 틀린 두 장 중 하나를 눌렀어도 먼저 덮는다 - 그 카드가 새 첫 장이 된다
  if (game.open.includes(i)) return 'none'
  game.open.push(i)
  if (game.open.length === 1) return 'first'

  game.tries++
  const [a, b] = game.open
  if (game.cards[a] === game.cards[b]) {
    game.matched[a] = game.matched[b] = true
    game.open = []
    game.found++
    if (game.found === game.cards.length / 2) game.done = true
    return 'match'
  }
  return 'miss'
}

export const isFaceUp = (game, i) => game.matched[i] || game.open.includes(i)
