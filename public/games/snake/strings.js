// 봄날 뱀 게임 화면 글자 사전 - 한국어 원문이 열쇠다 (쓰는 법은 js/lang.js)

const s = (n, one, many) => `${n} ${n === 1 ? one : many}`

export const en = {
  '봄날 뱀 게임': 'Bomnal Snake',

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

  // 오늘의 판 ({day} 는 lang.js monthDay 가 언어에 맞게 만든다)
  '{day} 판': '{day} board',
  '오늘의 판 · {day}': 'Daily · {day}',

  // 판 위 글자 (캔버스)
  '{n}단계 · {shape}': 'Level {n} · {shape}',
  '남은 사과 {left} / {goal}': 'Apples {left} / {goal}',
  '최고 {n}단계': 'Best Lv {n}',
  '잠깐 멈춤': 'Paused',
  '방향키나 화면을 누르면 계속': 'Press an arrow key or tap to resume',
  '오늘은 모두 같은 판. 누가 더 멀리 갈까?': 'Same board for everyone today. Who’ll go furthest?',
  '사과 {n}개를 다 먹으면 통과': 'Eat all {n} apples to clear the level',
  '가운데 구멍 조심!': 'Mind the hole in the middle!',
  '빨라져요 ×{x}': 'Speeding up ×{x}',
  '🔥 {n}연속!': '🔥 {n}x streak!',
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
  '보통 리그': 'Normal league',
  '전문가 리그. 처음부터 1.25배 빠릅니다': 'Expert league. 1.25× faster from the start',
  '오늘의 판. 오늘은 모두 같은 사과 자리입니다': 'Daily board. Everyone gets the same apples today',

  // 기록 카드 한마디 (오늘의 판)
  '오늘의 판, 나 여기까지 왔다. 따라와 봐': 'Today’s board: I got this far. Catch me if you can.',
  '오늘의 판은 모두 같은 판. 나보다 잘할 수 있어?': 'Same board for everyone today. Can you beat me?',
}
