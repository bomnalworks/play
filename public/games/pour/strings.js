// 봄날 물감 퍼즐 화면 글자 사전 - 한국어 원문이 열쇠다 (쓰는 법은 js/lang.js)

const s = (n, one, many) => `${n} ${n === 1 ? one : many}`

export const en = {
  '봄날 물감 퍼즐': 'Bomnal Paint Puzzle',
  '전문가': 'Expert',

  // 판 위 글자 (캔버스)
  '+{s}초': '+{s}s',
  '완벽해요!': 'Perfect!',
  '✨ 한 관 완성!': '✨ Tube complete!',
  '통과!': 'Cleared!',
  '가린 판': 'Hidden board',
  '{n}단계': 'Level {n}',
  '{n}단계 통과': 'Level {n} cleared',
  '시간이 다 됐어요': 'Time’s up',
  '같은 판을 처음부터 다시 합니다': 'Same board, from the start',
  '눌러서 다시': 'Tap to retry',
  '눌러서 다음 단계 →': 'Tap for the next level →',
  '눌러서 시작': 'Tap to start',
  '색 {n}가지': '{n} colors',
  '{s}초 안에': '{s}s limit',
  '이 단계부터: {rules}': 'From this level: {rules}',
  '부을 곳이 없어요 · 되돌리기나 관 더하기': 'No moves left · Undo or add a tube',
  '관을 누르고, 부을 관을 누르세요': 'Tap a tube, then tap where to pour',
  '길을 못 찾았어요': 'Couldn’t find a way',
  '이대로는 안 풀려요': 'Not solvable from here',
  '되돌리거나 관을 더해 보세요': 'Try undoing or adding a tube',
  '되돌려 보세요': 'Try undoing',

  // 이 단계부터 바뀌는 규칙
  '관 더하기 {n}번': 'Extra tube ×{n}',
  '관 더하기 없음': 'No extra tube',
  '되돌리기 {n}번': 'Undo ×{n}',
  '힌트 {n}번': 'Hint ×{n}',
  '힌트 없음': 'No hints',
  '더 엉킨 판': 'More tangled boards',
  '맨 위 칸만 보여요': 'Only the top layer shows',
  '색이 {n}가지예요': '{n} colors now',

  // 통과 한 줄 (통과 화면·공유 카드)
  '{n}번 부어서': ({ n }) => s(n, 'pour', 'pours'),
  '도움 없이': 'no help',
  '관 더하기': 'extra tube',
  '{s}초 남기고': '{s}s left',

  // 위 줄·버튼
  '{n}번': ({ n }) => s(n, 'pour', 'pours'),
  '되돌리기 {n}': 'Undo {n}',
  '관 더하기 {n}': 'Add tube {n}',
  '힌트 {n}': 'Hint {n}',
  '다시': 'Restart',
  '한 번 더': 'Tap again',
  '⏱ {s}초': '⏱ {s}s',

  // 이어서 할까요?
  '{mode}지난번 {n}단계까지 했어요': ({ mode, n }) => `Last time you reached ${mode ? 'expert ' : ''}level ${n}`,
  '지금까지 최고 {n}단계 통과': 'Best so far: level {n} cleared',
  '{n}단계부터 이어서': 'Continue from level {n}',

  // 화면 읽기 프로그램에 읽어 주는 말
  '시작! {s}초 안에 색 {n}가지를 모으세요': 'Go! Sort {n} colors in {s} seconds',
  '더 부을 곳이 없어요. 되돌리거나 관을 더하세요': 'No moves left. Undo or add a tube',
  '{n}칸 부었어요': ({ n }) => `Poured ${s(n, 'layer', 'layers')}`,
  '{n}번 관을 들었어요. 부을 관을 고르세요': 'Picked up tube {n}. Choose where to pour',
  '다 채운 관이에요': 'That tube is complete',
  '여기에는 부을 수 없어요': 'You can’t pour here',
  '빈 관이에요': 'That tube is empty',
  '되돌리기를 다 썼어요': 'No undos left',
  '한 수 되돌렸어요. 되돌리기 {n}번 남음': ({ n }) => `Move undone. ${s(n, 'undo', 'undos')} left`,
  '빈 관을 하나 더 놓았어요': 'Added an empty tube',
  '이 단계는 힌트가 없어요': 'No hints on this level',
  '{text}. 되돌려 보세요 (힌트는 줄지 않았어요)': '{text}. Try undoing (your hint wasn’t used)',
  '{from}번 관을 {to}번 관에 부어 보세요': 'Try pouring tube {from} into tube {to}',
  '{n}단계 통과! {moves}번 부었어요. 화면을 누르면 다음 단계': ({ n, moves }) => `Level ${n} cleared in ${s(moves, 'pour', 'pours')}. Tap for the next level`,
  '시간이 다 됐어요. 화면을 누르면 이 단계를 처음부터': 'Time’s up. Tap to restart this level',
  '화면을 누르면 시작': 'Tap the board to start',
  '{n}단계 처음부터': 'Level {n} from the start',
  '지난번 {n}단계까지 했어요. 이어서 할지, 1단계부터 다시 할지 고르세요': 'You got to level {n} last time. Continue, or start over from level 1?',
  '1단계부터 다시 합니다': 'Starting over from level 1',
  '{n}번 관': 'Tube {n}',
  '{n}번 관, 비었어요': 'Tube {n}, empty',
}
