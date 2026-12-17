// 봄날 블록 퍼즐 화면 글자 사전 - 한국어 원문이 열쇠다 (쓰는 법은 js/lang.js)

const s = (n, one, many) => `${n} ${Number(String(n).replace(/,/g, '')) === 1 ? one : many}`

export const en = {
  '봄날 블록 퍼즐': 'Bomnal Block Puzzle',

  // 90초 모드
  '90초': '90 seconds',
  '90초 끝': 'Time’s up',
  '여유모드': 'Relaxed mode',
  '새 판입니다. 첫 조각을 놓으면 90초 시계가 돕니다': 'New game. The 90-second clock starts when you place the first piece',
  '90초 모드. 첫 조각을 놓으면 90초 시계가 돕니다': '90-second mode. The clock starts when you place the first piece',
  '연습 모드. 순위에 오르지 않아요': 'Practice mode. It doesn’t count for the leaderboard',

  // 판 위 글자 (캔버스)
  '좋아요!': 'Nice!',
  '멋져요!': 'Great!',
  '대단해요!': 'Amazing!',
  '판 비움!': 'Board cleared!',
  '최고 기록 돌파!': 'New best!',
  '콤보 ×{n}': ({ n, short }) => (short ? `×${n}` : `Combo ×${n}`), // short: 위 줄 배지 (좁다)
  '더 놓을 곳이 없어요': 'No room left',
  '{n}점': ({ n }) => s(n, 'point', 'points'),
  '최고 기록!': 'New best!',
  '최고 {n}점': 'Best: {n}',
  '눌러서 새 판': 'Tap for a new game',

  // 위 줄·버튼
  '최고 {n}': 'Best {n}',
  '새 판': 'New', // 위 줄 단추 - 좁아서 짧게
  '한 번 더 누르면 새 판': 'Sure?',
  '콤보 {n}배, 끊기기까지 {left}수': ({ n, left }) => `Combo ×${n}, ${s(left, 'move', 'moves')} until it breaks`,

  // 공유 카드 한 줄
  '{n}조각': ({ n }) => s(n, 'piece', 'pieces'),
  '{n}줄 지움': ({ n }) => `${s(n, 'line', 'lines')} cleared`,
  '최고 콤보 ×{n}': 'best combo ×{n}',

  // 화면 읽기 프로그램에 읽어 주는 말
  '콤보 {n}': 'combo {n}',
  '새 조각 세 개': 'three new pieces',
  '{why}. {n}점, 최고 기록입니다': ({ why, n }) => `${why}. ${s(n, 'point', 'points')}, a new best`,
  '{why}. {n}점, 최고 {best}점': ({ why, n, best }) => `${why}. ${s(n, 'point', 'points')}. Best: ${best}`,
  '새 판입니다': 'New game',
}
