// 봄날 뱀 게임 화면 글자 사전 - 한국어 원문이 열쇠다 (쓰는 법은 js/lang.js)

const s = (n, one, many) => `${n} ${n === 1 ? one : many}`

export const en = {
  '봄날 뱀 게임': 'Bomnal Snake',

  // 90초 모드
  '90초 게임': '90-Second Game',
  '오늘의 90초 · {day}': 'Daily 90 · {day}',
  '1단계부터 · 사과를 먹어 점수로 겨뤄요': 'From level 1 · Eat apples and play for points',
  '오늘은 모두 같은 판. 누가 더 많이 모을까?': 'Same board for everyone today. Who’ll score the most?',
  '방향키나 화면을 밀어서 출발하면 시계가 돕니다': 'Press an arrow key or swipe to start the clock',
  '시작! {s}초 동안 사과를 먹어 점수를 모으세요': 'Go! Eat apples and score for {s} seconds',
  '{n}점': '{n} pts',
  '최고 {n}점': 'Best {n} pts',
  '{n}단계 통과! +{bonus}점': 'Level {n} cleared! +{bonus} pts',
  '같은 단계 다시 합니다': 'Retrying this level',
  '90초 끝!': 'Time’s up!',
  '하트를 다 썼어요': 'Out of hearts',
  '여유모드': 'Relaxed mode',
  '{why} {score}점, 최고 기록입니다': ({ why, score }) => `${why} ${score} pts, a new best`,
  '{why} {score}점, {n}단계까지 갔어요. 화면을 누르면 한 번 더': ({ why, score, n }) => `${why} ${score} pts, reached level ${n}. Tap to play again`,
  '90초 모드. 출발하면 90초 시계가 돕니다': '90-second mode. The clock starts when you set off',
  '오늘의 90초. 오늘은 모두 같은 사과 자리입니다': 'Daily 90. Everyone gets the same apples today',
  '연습 모드. 순위에 오르지 않아요': 'Practice mode. It doesn’t count for the leaderboard',

  // 모양 판 이름 (logic.js SHAPES)
  '네모': 'Square',
  '동그라미': 'Circle',
  '마름모': 'Diamond',
  '십자': 'Cross',
  '육각형': 'Hexagon',
  '하트': 'Heart',
  '세모': 'Triangle',
  '도넛': 'Donut',
  '별': 'Star',
  '팔각형': 'Octagon',


  // 판 위 글자 (캔버스)
  '{n}단계 · {shape}': 'Level {n} · {shape}',
  '남은 사과 {left} / {goal}': 'Apples {left} / {goal}',
  '최고 {n}단계': 'Best Lv {n}',
  '잠깐 멈춤': 'Paused',
  '방향키나 화면을 누르면 계속': 'Press an arrow key or tap to resume',
  '사과 {n}개를 다 먹으면 통과': 'Eat all {n} apples to clear the level',
  '가운데 구멍 조심!': 'Mind the hole in the middle!',
  '빨라져요 ×{x}': 'Speeding up ×{x}',
  '✈ {n}연속!': '✈ {n}x streak!',
  '방향키나 화면을 밀어서 출발': 'Press an arrow key or swipe to start',
  '{n}단계 통과!': 'Level {n} cleared!',
  '눌러서 계속': 'Tap to continue',
  '벽에 부딪혔어요': 'You hit the wall',
  '구멍에 빠졌어요': 'You fell into the hole',
  '몸에 부딪혔어요': 'You ran into yourself',
  '하트 {n}개 남았어요': ({ n }) => `${s(n, 'heart', 'hearts')} left`,
  '눌러서 이 단계 다시': 'Tap to retry this level',
  // {n}단계 통과 = 통과한 단계 수 (1단계에서 끝나면 0)
  '{n}단계 통과': ({ n }) => (n ? `Level ${n} cleared` : 'No levels cleared'),
  '최고 기록!': 'New best!',
  '최고 {best}': 'Best: {best}',
  '눌러서 다시': 'Tap to play again',

  // 기록
  '아직 없음': 'none yet',
  '{n}단계 · {time}': 'Level {n} · {time}',
  '사과 {n}개': ({ n }) => s(n, 'apple', 'apples'),
  '속도 ×{x}': 'Speed ×{x}',

  // 단추
  '다시': 'Play again',
  '시작': 'Start',
  '처음부터': 'Restart',
  '이어하기 ({n}단계)': 'Continue (level {n})',

  // 화면 읽기 프로그램 안내 (#status)
  '{n}단계 출발': 'Level {n}, go',
  '{n}단계 통과. {time}': 'Level {n} cleared. {time}',
  '{n}단계 통과, 최고 기록입니다': 'Level {n} cleared. New best',
  '끝. {n}단계 통과, {time}. 최고 {best}': ({ n, time, best }) => `Game over. ${n ? `Level ${n} cleared` : 'No levels cleared'}, ${time}. Best: ${best}`,
  '계속': 'Resumed',

  // 기록 카드 한마디 (오늘의 90초)
  '오늘의 판, 나 여기까지 왔다. 따라와 봐': 'Today’s board: I got this far. Catch me if you can.',
  '오늘의 판은 모두 같은 판. 나보다 잘할 수 있어?': 'Same board for everyone today. Can you beat me?',
}
