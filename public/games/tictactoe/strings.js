// 봄날 틱택토 화면 글자 사전 - 한국어 원문이 열쇠다 (쓰는 법은 js/lang.js)

export const en = {
  '봄날 틱택토': 'Bomnal Tic-Tac-Toe',
  '전문가': 'Expert',
  '내 전적 · 전문가': 'My record · Expert',

  // 난이도 (logic.js LEVEL_NAME)·먼저 두기
  '초급': 'Easy',
  '중급': 'Medium',
  '고급': 'Hard',
  '내가 먼저': 'Me first',
  '컴퓨터 먼저': 'Computer first',

  // 판 아래 한 줄
  '한 수 {s}초': '{s}s per move',
  '먼저 두세요': 'You go first',
  '컴퓨터가 먼저 둡니다': 'The computer goes first',
  '새 판을 누르면 다음 판': 'Tap ‘New game’ to play again',
  '곧 다음 판': 'Next game coming up',
  '시간이 다 됐어요. 졌어요 - {after}': 'Time’s up. You lose - {after}',
  '이겼어요! {after}': 'You win! {after}',
  '졌어요. {after}': 'You lose. {after}',
  '비겼어요 - 고급과 비기면 잘한 거예요. {after}': 'It’s a draw - a draw against Hard is a good result. {after}',
  '비겼어요. {after}': 'It’s a draw. {after}',
  '⏱ {s}초': '⏱ {s}s',

  // 공유 카드
  '승리': 'Won',
  '무승부': 'Drew',
  '패배': 'Lost',
  '{level} {result}': '{result} vs {level}',
  '시간 초과': 'Out of time',

  // 화면 읽기 프로그램에 읽어 주는 말
  '{row}행 {col}열 {what}': 'Row {row}, column {col}, {what}',
  '빈칸': 'empty',
}
