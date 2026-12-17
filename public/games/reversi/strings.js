// 봄날 리버시 화면 글자 사전 - 한국어 원문이 열쇠다 (쓰는 법은 js/lang.js)

export const en = {
  '봄날 리버시': 'Bomnal Reversi',
  '전문가': 'Expert',
  '내 전적 · 전문가': 'My record · Expert',

  // 난이도 (logic.js LEVEL_NAME)·돌 색
  '초급': 'Easy',
  '중급': 'Medium',
  '고급': 'Hard',
  '흑': 'Black',
  '백': 'White',
  '흑 (먼저)': 'Black (first)',
  '백 (나중)': 'White (second)',

  // 90초 모드
  '90초 - 둘 곳을 눌러 시작하세요': '90 seconds - tap a square to start',
  '{n}점': '{n} pts',
  '90초 최고 {n}점': '90-second best: {n} pts',
  '90초 최고 기록에 도전해 보세요': 'Set your first 90-second best',
  '최고 기록': 'new best',
  '새 판을 누르면 다시 시작': 'tap ‘New game’ to go again',
  '여유모드': 'Relaxed mode',
  '돌 수로 판정': 'decided on disc count',
  '90초 끝! 돌 수로 판정해 이겼어요 {mine} : {theirs} · {n}점': 'Time! You win on disc count, {mine} : {theirs} · {n} pts',
  '90초 끝! 돌 수로 판정해 졌어요 {mine} : {theirs} · {n}점': 'Time! You lose on disc count, {mine} : {theirs} · {n} pts',
  '90초 끝! 돌 수로 판정해 비겼어요 {mine} : {theirs} · {n}점': 'Time! A draw on disc count, {mine} : {theirs} · {n} pts',
  '이겼어요! {mine} : {theirs} · {n}점': 'You win! {mine} : {theirs} · {n} pts',
  '졌어요. {mine} : {theirs} · {n}점': 'You lose. {mine} : {theirs} · {n} pts',
  '비겼어요. {mine} : {theirs} · {n}점': 'It’s a draw. {mine} : {theirs} · {n} pts',

  // 판 아래 한 줄
  '{level} 컴퓨터와 한 판': 'Playing the computer on {level}',
  '전문가 {level} 컴퓨터와 한 판': 'Expert: playing the computer on {level}',
  '한 수 {s}초': '{s}s per move',
  '나는 {color}': 'You are {color}',
  '나는 {color} - 먼저 두세요': 'You are {color} - you go first',
  '컴퓨터가 둘 곳이 없어요. 한 번 더 두세요.': 'The computer has no move. Go again.',
  '둘 곳이 없어 차례를 넘깁니다.': 'You have no move, so your turn passes.',
  '시간이 다 됐어요. 졌어요 ({mine} : {theirs}) - 새 판으로 다시 해 보세요.': 'Time’s up. You lose ({mine} : {theirs}). Try a new game.',
  '이겼어요! {mine} : {theirs}': 'You win! {mine} : {theirs}',
  '졌어요. {mine} : {theirs} - 새 판으로 다시 해 보세요.': 'You lose. {mine} : {theirs}. Try a new game.',
  '비겼어요. {mine} : {theirs}': 'It’s a draw. {mine} : {theirs}',
  '한 수 물렀어요.': 'Took back a move.',

  // 시계·차례
  '⏱ {s}초': '⏱ {s}s',
  '판 끝': 'Game over',
  '컴퓨터가 생각 중…': 'Computer is thinking…',
  '내 차례': 'Your turn',

  // 공유 카드
  '승리': 'Won',
  '+{n} 뒤집기!': '+{n} flipped!',
  '무승부': 'Drew',
  '패배': 'Lost',
  '{level} {result} {mine} : {theirs}': '{result} vs {level} · {mine} : {theirs}',
  '시간 초과': 'Out of time',

  // 화면 읽기 프로그램에 읽어 주는 말
  '{row}행 {col}열 {what}': 'Row {row}, column {col}, {what}',
  '빈칸': 'empty',
  '둘 수 있음': 'you can play here',
  '{color}({who}) {n}개': '{color} ({who}): {n}',
  '나': 'you',
  '컴퓨터': 'computer',
}
