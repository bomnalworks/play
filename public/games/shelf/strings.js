// 봄날 선반 정리 화면 글자 사전 - 한국어 원문이 열쇠다 (쓰는 법은 js/lang.js)

const s = (n, one, many) => `${n} ${n === 1 ? one : many}`

export const en = {
  '봄날 선반 정리': 'Bomnal Shelf Sort',
  '전문가': 'Expert',

  // 물건 이름 (화면 읽기 프로그램용)
  '사과': 'apple',
  '레몬': 'lemon',
  '찻잔': 'teacup',
  '화분': 'flowerpot',
  '별사탕': 'star candy',
  '하트': 'heart',
  '우유병': 'milk bottle',
  '양초': 'candle',
  '도토리': 'acorn',
  '물방울': 'water drop',
  '단추': 'button',
  '잎': 'leaf',

  // 판 위 글자 (캔버스)
  '+{s}초': '+{s}s',
  '+{n}줄': ({ n }) => `+${s(n, 'row', 'rows')}`,
  '완벽해요!': 'Perfect!',
  '통과!': 'Cleared!',
  '가린 판': 'Hidden board',
  '{n}단계': 'Level {n}',
  '{n}단계 통과': 'Level {n} cleared',
  '시간이 다 됐어요': 'Time’s up',
  '같은 판을 처음부터 다시 합니다': 'Same board, from the start',
  '눌러서 다시': 'Tap to retry',
  '눌러서 다음 단계 →': 'Tap for the next level →',
  '눌러서 시작': 'Tap to start',
  '{n}묶음': ({ n }) => s(n, 'set', 'sets'),
  '{s}초 안에': '{s}s limit',
  '이 단계부터: {rules}': 'From this level: {rules}',
  '빈 칸이 없어요 · 되돌리기나 선반 더하기': 'No free spots · Undo or add a shelf',
  '물건을 누르고, 놓을 선반을 누르세요': 'Tap an item, then tap a shelf',
  '남은 묶음 {n}': 'Sets left: {n}',
  '길을 못 찾았어요': 'Couldn’t find a way',
  '이대로는 안 풀려요': 'Not solvable from here',
  '되돌리거나 선반을 더해 보세요': 'Try undoing or adding a shelf',
  '되돌려 보세요': 'Try undoing',

  // 이 단계부터 바뀌는 규칙
  '선반 더하기 {n}번': 'Extra shelf ×{n}',
  '선반 더하기 없음': 'No extra shelf',
  '되돌리기 {n}번': 'Undo ×{n}',
  '힌트 {n}번': 'Hint ×{n}',
  '힌트 없음': 'No hints',
  '더 엉킨 판': 'More tangled boards',
  '뒷줄이 안 보여요': 'Back rows are hidden',
  '빈 칸이 {n}개뿐이에요': ({ n }) => `Only ${s(n, 'free spot', 'free spots')}`,
  '선반이 {n}개예요': '{n} shelves now',

  // 통과 한 줄 (통과 화면·공유 카드)
  '{n}번 옮겨서': ({ n }) => s(n, 'move', 'moves'),
  '도움 없이': 'no help',
  '선반 더하기': 'extra shelf',
  '{s}초 남기고': '{s}s left',

  // 위 줄·버튼
  '{n}번': ({ n }) => s(n, 'move', 'moves'),
  '되돌리기 {n}': 'Undo {n}',
  '선반 더하기 {n}': 'Add shelf {n}',
  '힌트 {n}': 'Hint {n}',
  '다시': 'Restart',
  '한 번 더': 'Tap again',
  '⏱ {s}초': '⏱ {s}s',

  // 이어서 할까요?
  '{mode}지난번 {n}단계까지 했어요': ({ mode, n }) => `Last time you reached ${mode ? 'expert ' : ''}level ${n}`,
  '지금까지 최고 {n}단계 통과': 'Best so far: level {n} cleared',
  '{n}단계부터 이어서': 'Continue from level {n}',

  // 화면 읽기 프로그램에 읽어 주는 말
  '시작! {s}초 안에 {n}묶음을 치우세요': ({ s: sec, n }) => `Go! Clear ${s(n, 'set', 'sets')} in ${sec} seconds`,
  '빈 칸이 없어요. 되돌리거나 선반을 더하세요': 'No free spots. Undo or add a shelf',
  '{item} 셋 치움. {n}묶음 남음': ({ item, n }) => `Three ${item}s cleared. ${s(n, 'set', 'sets')} left`,
  '{item}, {n}번 선반에 놓았어요': 'Put the {item} on shelf {n}',
  '{n}번 선반의 {item}. 놓을 선반을 고르세요': 'Picked up the {item} on shelf {n}. Choose a shelf',
  '빈 칸이에요. 먼저 물건을 고르세요': 'That spot is empty. Pick an item first',
  '빈 칸이 없는 선반이에요': 'That shelf has no free spot',
  '되돌리기를 다 썼어요': 'No undos left',
  '한 수 되돌렸어요. 되돌리기 {n}번 남음': ({ n }) => `Move undone. ${s(n, 'undo', 'undos')} left`,
  '빈 선반을 하나 더 놓았어요': 'Added an empty shelf',
  '이 단계는 힌트가 없어요': 'No hints on this level',
  '{text}. 되돌려 보세요 (힌트는 줄지 않았어요)': '{text}. Try undoing (your hint wasn’t used)',
  '{from}번 선반의 {item}, {to}번 선반으로 옮겨 보세요': 'Try moving the {item} on shelf {from} to shelf {to}',
  '{n}단계 통과! {moves}번 옮겼어요. 화면을 누르면 다음 단계': ({ n, moves }) => `Level ${n} cleared in ${s(moves, 'move', 'moves')}. Tap for the next level`,
  '시간이 다 됐어요. 화면을 누르면 이 단계를 처음부터': 'Time’s up. Tap to restart this level',
  '화면을 누르면 시작': 'Tap the board to start',
  '{n}단계 처음부터': 'Level {n} from the start',
  '지난번 {n}단계까지 했어요. 이어서 할지, 1단계부터 다시 할지 고르세요': 'You got to level {n} last time. Continue, or start over from level 1?',
  '1단계부터 다시 합니다': 'Starting over from level 1',
  '{n}번 선반, {item}': 'Shelf {n}, {item}',
  '{n}번 선반, 빈 칸': 'Shelf {n}, empty spot',
}
