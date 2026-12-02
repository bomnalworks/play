// 봄날 블록 퍼즐 화면 글자 사전 - 한국어 원문이 열쇠다 (쓰는 법은 js/lang.js)

const s = (n, one, many) => `${n} ${Number(String(n).replace(/,/g, '')) === 1 ? one : many}`

export const en = {
  '봄날 블록 퍼즐': 'Bomnal Block Puzzle',

  // 판 위 글자 (캔버스)
  '좋아요!': 'Nice!',
  '멋져요!': 'Great!',
  '대단해요!': 'Amazing!',
  '판 비움!': 'Board cleared!',
  '최고 기록 돌파!': 'New best!',
  '콤보 ×{n}': ({ n, short }) => (short ? `×${n}` : `Combo ×${n}`), // short: 위 줄 배지 (좁다)
  '시간이 다 됐어요': 'Time’s up',
  '더 놓을 곳이 없어요': 'No room left',
  '{n}점': ({ n }) => s(n, 'point', 'points'),
  '최고 기록!': 'New best!',
  '최고 {n}점': 'Best: {n}',
  '눌러서 새 판': 'Tap for a new game',

  // 위 줄·버튼
  '최고 {n}': 'Best {n}',
  '새 판': 'New', // 위 줄 단추 - 좁아서 짧게
  '한 번 더 누르면 새 판': 'Sure?',
  '⏱ {s}초': '⏱ {s}s',
  '콤보 {n}배, 끊기기까지 {left}수': ({ n, left }) => `Combo ×${n}, ${s(left, 'move', 'moves')} until it breaks`,

  // 공유 카드 한 줄
  '{n}조각': ({ n }) => s(n, 'piece', 'pieces'),
  '{n}줄 지움': ({ n }) => `${s(n, 'line', 'lines')} cleared`,
  '최고 콤보 ×{n}': 'best combo ×{n}',
  '조각 하나 {s}초까지': 'down to {s}s a piece',

  // 화면 읽기 프로그램에 읽어 주는 말
  '콤보 {n}': 'combo {n}',
  '새 조각 세 개': 'three new pieces',
  '{why}. {n}점, 최고 기록입니다': ({ why, n }) => `${why}. ${s(n, 'point', 'points')}, a new best`,
  '{why}. {n}점, 최고 {best}점': ({ why, n, best }) => `${why}. ${s(n, 'point', 'points')}. Best: ${best}`,
  '새 판입니다. 첫 조각을 놓으면 시계가 돕니다': 'New game. The clock starts when you place the first piece',
  '새 판입니다': 'New game',
  '전문가 모드. 조각 하나를 놓을 시간이 정해져 있어요. 첫 조각을 놓으면 시계가 돕니다': 'Expert mode. Each piece has a time limit. The clock starts when you place the first piece',
  '보통 모드': 'Normal mode',
}
