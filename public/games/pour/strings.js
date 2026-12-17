// 봄날 물감 퍼즐 화면 글자 사전 - 한국어 원문이 열쇠다 (쓰는 법은 js/lang.js)

const s = (n, one, many) => `${n} ${n === 1 ? one : many}`

export const en = {
  '봄날 물감 퍼즐': 'Bomnal Paint Puzzle',
  // 90초 모드
  '90초 게임': '90-Second Game',
  '90초 게임. 화면을 누르면 시작': '90-second game. Tap the board to start',
  '1단계부터 · 단계 통과하면 바로 다음 판': 'From level 1 · Clear a level to jump straight to the next',
  '여유모드 {s}초 · 순위 제외 · 1단계부터': 'Relaxed mode {s}s · Not ranked · From level 1',
  '여유모드': 'Relaxed mode',
  '최고 {best}점 · 관 완성 +{tube}점': 'Best {best} pts · Tube complete +{tube} pts',
  '관 완성 +{tube}점, 통과 보너스까지': 'Tube complete +{tube} pts, plus clear bonuses',
  '시작! {s}초 동안 물감을 모아 점수를 모으세요': 'Go! Sort the paint and score for {s} seconds',
  '✈ +{n}점': '✈ +{n} pts',
  '{n}점': '{n} pts',
  '{n}단계 통과! +{bonus}점': 'Level {n} cleared! +{bonus} pts',
  '{n}단계 통과! 다음 단계로 갑니다': 'Level {n} cleared! On to the next level',
  '막혔어요. 같은 판을 처음부터 다시 합니다': 'Stuck. Restarting the same board',
  '같은 판을 처음부터 다시 합니다': 'Restarting the same board',
  '90초 끝!': 'Time’s up!',
  '90초 끝! {score}점, {n}단계까지 갔어요. 화면을 누르면 한 번 더': ({ score, n }) => `Time’s up! ${score} pts, reached level ${n}. Tap to play again`,
  '{score}점 · {n}단계까지': '{score} pts · Reached level {n}',
  '{score}점 · {n}단계까지 · 최고 {best}점': '{score} pts · Reached level {n} · Best {best} pts',
  '눌러서 한 번 더': 'Tap to play again',
  '지난번 {n}단계까지 했어요': 'Last time you reached level {n}',

  // 판 위 글자 (캔버스)
  '완벽해요!': 'Perfect!',
  '통과!': 'Cleared!',
  '가린 판': 'Hidden board',
  '{n}단계': 'Level {n}',
  '{n}단계 통과': 'Level {n} cleared',
  '같은 판을 처음부터 다시 합니다': 'Same board, from the start',
  '눌러서 다음 단계 →': 'Tap for the next level →',
  '눌러서 시작': 'Tap to start',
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

  // 위 줄·버튼
  '{n}번': ({ n }) => s(n, 'pour', 'pours'),
  '되돌리기 {n}': 'Undo {n}',
  '관 더하기 {n}': 'Add tube {n}',
  '힌트 {n}': 'Hint {n}',
  '다시': 'Restart',
  '한 번 더': 'Tap again',

  // 이어서 할까요?
  '지금까지 최고 {n}단계 통과': 'Best so far: level {n} cleared',
  '{n}단계부터 이어서': 'Continue from level {n}',

  // 화면 읽기 프로그램에 읽어 주는 말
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
  '{n}단계 처음부터': 'Level {n} from the start',
  '지난번 {n}단계까지 했어요. 이어서 할지, 1단계부터 다시 할지 고르세요': 'You got to level {n} last time. Continue, or start over from level 1?',
  '1단계부터 다시 합니다': 'Starting over from level 1',
  '{n}번 관': 'Tube {n}',
  '{n}번 관, 비었어요': 'Tube {n}, empty',
}
