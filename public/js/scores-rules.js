// 오락실 순위표 규칙 - 어느 게임의 어느 판을, 무엇으로, 어느 쪽이 높게 줄 세우는가.
// 사이트(js/scores.js)와 순위표 서버(worker/)가 이 파일 하나를 같이 쓴다. DOM 이 없다.
//
// 저장하는 것은 이니셜 3글자 · 점수 · 날짜뿐이다. 이름·연락처·IP 는 받지도 남기지도 않는다.

// 짝맞추기 단계 표는 게임 쪽 것을 그대로 쓴다 (DOM 없는 작은 파일이라 서버에 들어가도 된다)
import { MAX_STAGE, pairsOf } from '../games/memory/logic.js'

export const TOP = 5 // 1~5등

const sec = (s) => s * 1000

// 오늘의 판: 판 이름이 'd' + 한국 날짜 8자리 (d20261202). 어제·오늘·내일만 받는다 (자정 앞뒤·시계 차이)
export const kstDay = (ms = Date.now(), plusDays = 0) =>
  new Date(ms + 9 * 3600 * 1000 + plusDays * 86400 * 1000).toISOString().slice(0, 10).replaceAll('-', '')
export const dailyBoard = (ms = Date.now()) => `d${kstDay(ms)}`
// 판(단계) 게임 순위: 통과한 단계가 많을수록 위, 같으면 걸린 시간이 짧을수록 위.
// 서버는 숫자 하나로 줄 세우므로 둘을 합친다: 단계 × 1천만 + (1천만 - 1 - 걸린 시간 0.1초 단위)
const SPAN = 10_000_000 // 0.1초 단위로 약 11일 - 넘으면 가장 느린 것으로 친다
export function stageTimeScore(stages, ms) {
  const ds = Math.min(SPAN - 1, Math.max(0, Math.round(ms / 100)))
  return stages * SPAN + (SPAN - 1 - ds)
}
export function splitStageTime(score) {
  const stages = Math.floor(score / SPAN)
  return { stages, ms: (SPAN - 1 - (score - stages * SPAN)) * 100 }
}

const dailyOk = (board) => [-1, 0, 1].some((d) => board === `d${kstDay(Date.now(), d)}`)
const range = (n) => Array.from({ length: n }, (_, i) => String(i + 1))

// 90초 리그: 모든 게임 공통 '90s' 판. 한 판 최대 90초, 부분 진행까지 세는 포인트제(단위 '점', 클수록 위).
// 기존 판과 단위가 다른 게임은 points90 에 90초 점수 범위를 따로 적는다. 단위·방향 자체가 다른
// 짝맞추기(시간 오름차순)·종이비행기(m)는 memory90·plane90 새 열쇠로 분리한다.
// 이 파일을 고치면 순위표 서버(worker/)도 다시 올려야 한다 (npx wrangler deploy) - 서버가 같은 파일을 쓴다.
export const BOARD_90 = '90s'
const label90 = (b, rest) => (b === BOARD_90 ? ['90초 리그'] : rest(b))

// better: 'high' 는 클수록, 'low' 는 작을수록(걸린 시간) 위
// min·max: 말이 안 되는 점수를 거른다 (브라우저가 보내는 값이라 조작할 수 있다 - 범위로만 막는다)
// label(board): 순위표에 붙는 판 이름 [원문, 자리 값]. 판이 하나뿐인 게임은 없다. name·unit·label 원문은 화면 글자라 js/strings.js 에 번역이 있다 (scores.js 가 옮긴다)
export const GAMES = {
  // 뱀 게임: 메인 모드는 90초(사과·콤보·단계 통과·남은 하트 점수). 연습은 순위 제외
  // daily: 오늘의 90초 순위표도 받는다 (boards 의 '90s' 와 따로, 점수 단위도 '점' - scoreOk·unitOf)
  // all·expert 는 90초 전환 전 보통·전문가 리그 기록을 읽기 위해 남겨 둔다
  snake: {
    name: '봄날 뱀 게임', better: 'high', unit: 'stage-time', boards: ['all', 'expert', '90s'], daily: true, points90: { min: 10, max: 999990 },
    label: (b) => label90(b, (x) => (x.startsWith('d') ? ['오늘의 90초 · {m}월 {d}일', { m: Number(x.slice(5, 7)), d: Number(x.slice(7, 9)) }] : [x === 'expert' ? '전문가 리그' : '보통 리그'])),
    // 1단계는 사과 5개 - 아무리 빨라도 한 단계에 3초는 걸린다
    min: () => SPAN, max: () => stageTimeScore(9999, 0),
  },
  // 화살·물감·나사: 1단계부터 이어 온 통과 단계 → 같으면 걸린 시간. 단계를 깰 때마다 같은 이니셜 기록을 고쳐 쓴다 (onePerName)
  arrows: {
    name: '봄날 화살 퍼즐', better: 'high', unit: 'stage-time', boards: ['all', 'expert', '90s'], onePerName: true, points90: { min: 10, max: 999999 },
    label: (b) => label90(b, (x) => [x === 'expert' ? '전문가 리그' : '보통 리그']), min: () => SPAN, max: () => stageTimeScore(9999, 0),
  },
  pour: {
    name: '봄날 물감 퍼즐', better: 'high', unit: 'stage-time', boards: ['all', 'expert', '90s'], onePerName: true, points90: { min: 10, max: 999999 },
    label: (b) => label90(b, (x) => [x === 'expert' ? '전문가 리그' : '보통 리그']), min: () => SPAN, max: () => stageTimeScore(9999, 0),
  },
  screws: {
    name: '봄날 나사 풀기', better: 'high', unit: 'stage-time', boards: ['all', 'expert', '90s'], onePerName: true, points90: { min: 10, max: 999999 },
    label: (b) => label90(b, (x) => [x === 'expert' ? '전문가 리그' : '보통 리그']), min: () => SPAN, max: () => stageTimeScore(9999, 0),
  },
  march: {
    name: '봄날 숫자 행진', better: 'high', unit: 'stage-time', boards: ['all', 'expert', '90s'], onePerName: true, points90: { min: 10, max: 999999 },
    label: (b) => label90(b, (x) => [x === 'expert' ? '전문가 리그' : '보통 리그']), min: () => SPAN, max: () => stageTimeScore(9999, 0),
  },
  // 복셀 슬래셔: 90초 리그부터 순위표가 생긴다 (연습은 순위 제외). 처치·절단·웨이브 보너스·남은 클론 점수
  voxel: { name: '봄날 복셀 슬래셔', better: 'high', unit: '점', boards: ['90s'], label: (b) => label90(b, () => []), min: () => 10, max: () => 999990 },
  // 꽃밭: 90초 리그부터 순위표가 생긴다 (연습은 순위 제외). 판을 다 풀면 꽃마다 100점 + 완성 500점, 풀던 판은 맞게 심은 꽃만
  garden: { name: '봄날 꽃밭', better: 'high', unit: '점', boards: ['90s'], label: (b) => label90(b, () => []), min: () => 100, max: () => 999900 },
  plane: { name: '봄날 종이비행기', better: 'high', unit: 'm', boards: ['all'], min: () => 1, max: () => 100000 },
  // 종이비행기 90초: 거리(m)에 아슬아슬·완주 보너스를 더한 점수라 판을 분리한다
  plane90: { name: '봄날 종이비행기', better: 'high', unit: '점', boards: ['90s'], label: (b) => label90(b, () => []), min: () => 1, max: () => 999990 },
  neoguri: { name: '봄날 너구리', better: 'high', unit: '점', boards: ['all', '90s'], label: (b) => label90(b, () => []), min: () => 10, max: () => 999990 },
  // 블록 퍼즐: 조각 하나만 놓아도 1점. 줄 점수에 콤보가 곱해져 커질 수 있어 위는 넉넉히
  blocks: { name: '봄날 블록 퍼즐', better: 'high', unit: '점', boards: ['all', '90s'], label: (b) => label90(b, () => []), min: () => 1, max: () => 99_999_999 },
  // 스도쿠는 레벨마다 따로. 아무리 빨라도 15초 안에는 못 푼다.
  // 10 은 sudoku/logic.js 의 MAX_LEVEL (생성기가 커서 가져오지 않는다 - 맞는지는 tests/scores.test.js 가 본다)
  sudoku: {
    name: '봄날 스도쿠', better: 'low', unit: 'time', boards: range(10), label: (b) => ['{n}레벨', { n: b }],
    min: () => sec(15), max: () => sec(24 * 3600),
  },
  // 짝맞추기는 단계마다 따로. 카드 한 장 뒤집는 데 0.2초는 걸린다 (짝 수 × 2장)
  memory: {
    name: '봄날 짝맞추기', better: 'low', unit: 'time', boards: range(MAX_STAGE), label: (b) => ['{n}단계', { n: b }],
    min: (board) => pairsOf(Number(board)) * 2 * 200, max: () => sec(24 * 3600),
  },
  // 짝맞추기 90초: 시간 오름차순인 기존 판과 방향이 반대라 열쇠를 분리한다
  memory90: { name: '봄날 짝맞추기', better: 'high', unit: '점', boards: ['90s'], label: (b) => label90(b, () => []), min: () => 100, max: () => 999990 },
  // 주차장·틱택토는 90초 리그부터 순위표가 생긴다 (기존 보통·전문가는 순위 제외)
  parking: { name: '봄날 주차장', better: 'high', unit: '점', boards: ['90s'], label: (b) => label90(b, () => []), min: () => 10, max: () => 999990 },
  tictactoe: { name: '봄날 틱택토', better: 'high', unit: '점', boards: ['90s'], label: (b) => label90(b, () => []), min: () => 1, max: () => 99990 },
  // 리버시는 90초 리그부터 순위표가 생긴다 (연습은 순위 제외). 난이도는 점수 기본점에 반영돼 보드는 하나
  reversi: { name: '봄날 리버시', better: 'high', unit: '점', boards: ['90s'], label: (b) => label90(b, () => []), min: () => 10, max: () => 2110 },
  // 스도쿠 90초: 레벨별 시간 오름차순인 기존 판과 방향이 반대라 열쇠를 분리한다
  sudoku90: { name: '봄날 스도쿠', better: 'high', unit: '점', boards: ['90s'], label: (b) => label90(b, () => []), min: () => 100, max: () => 999990 },
}

// 이니셜에 쓰면 안 되는 낱말 (영어 욕설·혐오 표현 몇 가지). 다 막지는 못한다
const BLOCK = new Set(['ASS', 'CUM', 'DIE', 'FAG', 'FUK', 'FUC', 'GAY', 'JEW', 'KKK', 'NIG', 'SEX', 'SHT', 'TIT', 'WTF', 'XXX', 'HIV', 'NAZ', 'SS'])

/** 대문자 A-Z·0-9 만 남기고 3글자로 자른다 (입력창이 치는 대로 이것을 쓴다) */
export const trimName = (raw) => String(raw ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3)

/** 이니셜을 대문자 A-Z·0-9 1~3글자로 다듬는다. 못 쓰는 이니셜이면 null */
export function cleanName(raw) {
  const name = trimName(raw)
  if (!name || BLOCK.has(name)) return null
  return name
}

export const boardOk = (game, board) =>
  Boolean(GAMES[game]?.boards.includes(String(board)) || (GAMES[game]?.daily && dailyOk(String(board))))

// 오늘의 90초 날짜 판인가 (뱀 게임만 daily - 그 판도 90초 점수 단위다)
const isDailyBoard = (g, board) => Boolean(g?.daily && /^d\d{8}$/.test(String(board)))

/** 이 게임·판에 올릴 수 있는 점수인가 (정수, 범위 안) */
export function scoreOk(game, board, score) {
  if (!boardOk(game, board) || !Number.isInteger(score)) return false
  const g = GAMES[game]
  // 90초 판(오늘의 90초 날짜 판 포함)은 단위가 '점'이라 범위가 다르다 (points90 이 없으면 게임 기본 범위)
  if ((String(board) === BOARD_90 || isDailyBoard(g, board)) && g.points90) return score >= g.points90.min && score <= g.points90.max
  return score >= g.min(String(board)) && score <= g.max(String(board))
}

/** 이 판의 점수 단위. 90초 판(오늘의 90초 포함)은 게임 기본 단위와 달라도 항상 '점'이다 */
export const unitOf = (game, board) =>
  String(board) === BOARD_90 || isDailyBoard(GAMES[game], board) ? '점' : GAMES[game]?.unit

const beats = (better, a, b) => (better === 'high' ? a > b : a < b)

/** 지금 순위(list)에 들 수 있는 점수인가. 같은 점수는 먼저 올린 사람이 위라 이겨야 든다 */
export function qualifies(game, list, score) {
  if (list.length < TOP) return true
  return beats(GAMES[game].better, score, list[list.length - 1].score)
}

/** 새 기록을 넣은 순위와 몇 등인지 (못 들면 rank 0, 순위는 그대로) */
export function insertScore(game, list, entry) {
  const better = GAMES[game].better
  // 이니셜 하나에 한 줄만 (onePerName): 내 기록보다 나을 때만 고쳐 쓴다
  if (GAMES[game].onePerName) {
    const mine = list.findIndex((e) => e.name === entry.name)
    if (mine >= 0) {
      if (!beats(better, entry.score, list[mine].score)) return { list, rank: 0 }
      list = list.filter((_, i) => i !== mine)
    }
  }
  let at = list.findIndex((e) => beats(better, entry.score, e.score))
  if (at < 0) at = list.length
  if (at >= TOP) return { list, rank: 0 }
  const next = [...list.slice(0, at), entry, ...list.slice(at)].slice(0, TOP)
  return { list: next, rank: at + 1 }
}
