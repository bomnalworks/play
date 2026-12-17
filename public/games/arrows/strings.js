// 봄날 화살 퍼즐 화면 글자 사전 - 한국어 원문이 열쇠다 (쓰는 법은 js/lang.js)

const s = (n, one, many) => `${n} ${n === 1 ? one : many}`

export const en = {
  '봄날 화살 퍼즐': 'Bomnal Arrow Puzzle',
  // 90초 모드
  '90초 게임': '90-Second Game',
  '90초 게임. 화면을 누르면 시작': '90-second game. Tap the board to start',
  '1단계부터 · 화살을 빼 점수로 겨뤄요': 'From level 1 · Pull arrows out and play for points',
  '여유모드': 'Relaxed mode',
  '시작! {s}초 동안 화살을 빼 점수를 모으세요': 'Go! Pull arrows out and score for {s} seconds',
  '✈ +{n}점': '✈ +{n} pts',
  '✈ {n}연속!': '✈ {n}x streak!',
  '{n}점': '{n} pts',
  '{n}단계 통과! +{bonus}점': 'Level {n} cleared! +{bonus} pts',
  '{n}단계 통과! 다음 단계로 갑니다': 'Level {n} cleared! On to the next level',
  '하트를 다 썼어요. 같은 판을 처음부터 다시 합니다': 'Out of hearts. Restarting the same board',
  '90초 끝 · {n}단계까지': 'Time’s up · Reached level {n}',
  '90초 끝! {score}점, {n}단계까지 갔어요. 화면을 누르면 한 번 더': ({ score, n }) => `Time’s up! ${score} pts, reached level ${n}. Tap to play again`,
  '눌러서 한 번 더': 'Tap to play again',
  '지난번 {n}단계까지 했어요': 'Last time you reached level {n}',

  // 모양 판 이름 (logic.js SHAPES)
  '하트': 'Heart',
  '트리': 'Tree',
  '별': 'Star',
  '도넛': 'Donut',
  '집': 'House',
  '달': 'Moon',
  '다이아': 'Diamond',
  '{shape} 판': '{shape} board',

  // 판 위 글자 (캔버스)
  '+{s}초': '+{s}s',
  '완벽해요!': 'Perfect!',
  '통과!': 'Cleared!',
  '{n}단계': ({ n, short }) => (short ? `Lv ${n}` : `Level ${n}`), // short: 위 줄 칸 (좁다)
  '{n}단계 통과': 'Level {n} cleared',
  '시간이 다 됐어요': 'Time’s up',
  '하트를 다 썼어요': 'Out of hearts',
  '같은 판을 처음부터 다시 합니다': 'Same board, from the start',
  '눌러서 다음 단계 →': 'Tap for the next level →',
  '눌러서 다시': 'Tap to retry',
  '눌러서 시작': 'Tap to start',
  '화살 {n}개 · {s}초 안에 다 빼기': ({ n, s: sec }) => `${s(n, 'arrow', 'arrows')} · clear in ${sec}s`,
  '전체 보기': 'Show all',
  '두 손가락으로 벌리면 크게 보여요': 'Spread two fingers to zoom in',

  // 이 단계부터 바뀌는 규칙
  '화살 색이 줄어요': 'Fewer arrow colors',
  '화살 색이 더 줄어요': 'Even fewer arrow colors',
  '모든 화살이 한 색이에요': 'All arrows are one color',
  '이제 시간 제한이 있어요': 'Time limit from now on',
  '하트가 {n}개예요': ({ n }) => `${s(n, 'heart', 'hearts')} now`,
  '이제 힌트가 없어요': 'No more hints',

  // 통과 한 줄 (통과 화면·공유 카드)
  '부딪힌 횟수 {n}': ({ n }) => (n === 1 ? 'Bumped once' : `Bumped ${n} times`),
  '한 번도 안 부딪혔어요': 'No bumps',
  '{s}초 남기고': '{s}s left',

  // 위 줄·버튼
  '하트 {n}개': ({ n }) => s(n, 'heart', 'hearts'),
  '힌트 {n}': 'Hint {n}',
  '힌트 없음': 'No hints',
  '다시': 'Retry',
  '한 번 더': 'Tap again',
  '⏱ {s}초': '⏱ {s}s',

  // 이어서 할까요?
  '지금까지 최고 {n}단계 통과': 'Best so far: level {n} cleared',
  '{n}단계부터 이어서': 'Continue from level {n}',

  // 화면 읽기 프로그램에 읽어 주는 말
  '시작! {s}초 안에 화살 {n}개를 빼세요': ({ n, s: sec }) => `Go! Clear ${s(n, 'arrow', 'arrows')} in ${sec} seconds`,
  '화살 하나 뺐어요. {n}개 남음': '1 arrow out. {n} left',
  '막혔어요. 하트 {n}개 남음': ({ n }) => `Blocked. ${s(n, 'heart', 'hearts')} left`,
  '{n}단계 통과! 화면을 누르면 다음 단계': 'Level {n} cleared! Tap for the next level',
  '{why}. 화면을 누르면 이 단계를 처음부터': '{why}. Tap to restart this level',
  '화면을 누르면 시작': 'Tap the board to start',
  '{n}단계 처음부터': 'Level {n} from the start',
  '지난번 {n}단계까지 했어요. 이어서 할지, 1단계부터 다시 할지 고르세요': 'You got to level {n} last time. Continue, or start over from level 1?',
  '1단계부터 다시 합니다': 'Starting over from level 1',
  '깜빡이는 화살은 지금 뺄 수 있어요': 'The blinking arrow can come out now',
  '위쪽': 'up',
  '오른쪽': 'right',
  '아래쪽': 'down',
  '왼쪽': 'left',
  '{row}줄 {col}칸 화살, {dir}': 'Arrow at row {row}, column {col}, pointing {dir}',
}
