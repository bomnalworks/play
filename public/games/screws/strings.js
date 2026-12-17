// 봄날 나사 풀기 화면 글자 사전 - 한국어 원문이 열쇠다 (쓰는 법은 js/lang.js)

const s = (n, one, many) => `${n} ${n === 1 ? one : many}`

export const en = {
  '봄날 나사 풀기': 'Bomnal Screw Puzzle',

  // 90초 모드
  '90초 게임': '90-Second Game',
  '90초 게임. 화면을 누르면 시작': '90-second game. Tap the board to start',
  '1단계부터 · 단계 통과하면 바로 다음 판': 'From level 1 · Clear a level to move straight on',
  '여유모드 {s}초 · 순위 제외 · 1단계부터': 'Relaxed mode {s}s · Not ranked · From level 1',
  '여유모드': 'Relaxed mode',
  '최고 {best}점 · 나사 {screw}점, 공구함 +{box}점': 'Best {best} pts · Screw {screw} pts, box +{box} pts',
  '나사 {screw}점, 공구함 +{box}점, 통과 보너스까지': 'Screw {screw} pts, box +{box} pts, plus clear bonuses',
  '시작! {s}초 동안 나사를 빼서 점수를 모으세요': 'Go! Take out screws and score for {s} seconds',
  '+{n}점': '+{n} pts',
  '{n}점': '{n} pts',
  '{n}단계 통과! +{bonus}점': 'Level {n} cleared! +{bonus} pts',
  '{n}단계 통과! 다음 단계로 갑니다': 'Level {n} cleared! On to the next level',
  '막혔어요. 같은 판을 처음부터 다시 합니다': 'Stuck. Restarting the same board',
  '같은 판을 처음부터 다시 합니다': 'Restarting the same board',
  '90초 끝!': 'Time’s up!',
  '90초 끝! {score}점, {n}단계까지 갔어요. 화면을 누르면 한 번 더': ({ score, n }) =>
    `Time’s up! ${score} points, reached level ${n}. Tap to play again`,
  '{score}점 · {n}단계까지': '{score} pts · Reached level {n}',
  '{score}점 · {n}단계까지 · 최고 {best}점': '{score} pts · Reached level {n} · Best {best} pts',
  '눌러서 한 번 더': 'Tap to play again',

  // 판 위 글자 (캔버스)
  '완벽해요!': 'Perfect!',
  '통과!': 'Cleared!',
  '{n}단계': 'Level {n}',
  '{n}단계 통과': 'Level {n} cleared',
  '눌러서 다음 단계 →': 'Tap for the next level →',
  '눌러서 시작': 'Tap to start',
  '나사 {n}개': ({ n }) => s(n, 'screw', 'screws'),
  '다음': 'Next',
  '끝': 'Last',
  '받침이 꽉 찼어요': 'Tray is full',
  '받침 한 칸 남음': 'One tray spot left',
  '뺄 나사가 없어요 · 되돌리기나 받침 더하기': 'No moves left · Undo or add a spot',
  '나사를 눌러 빼세요 · 같은 색 공구함으로 들어가요': 'Tap a screw · It goes to the box of its color',

  // 이 단계부터 바뀌는 규칙
  '받침 더하기를 하나 받았어요. 가진 것 {n}개': 'You got an extra spot. You have {n}',
  '받침 더하기 +1': 'Extra spot +1',
  '가진 것 {n}개': 'You have {n}',
  '되돌리기 {n}번': 'Undo ×{n}',
  '색이 {n}가지예요': '{n} colors now',

  // 통과 한 줄 (연습 통과 화면·공유 카드)
  '{n}번 만에': ({ n }) => s(n, 'move', 'moves'),
  '도움 없이': 'no help',
  '받침 더하기': 'extra spot',

  // 위 줄·버튼
  '되돌리기 {n}': 'Undo {n}',
  '받침 더하기 {n}': 'Add spot {n}',
  '다시': 'Restart',
  '한 번 더': 'Tap again',

  // 이어서 할까요? (연습)
  '지난번 {n}단계까지 했어요': 'Last time you reached level {n}',
  '지금까지 최고 {n}단계 통과': 'Best so far: level {n} cleared',
  '{n}단계부터 이어서': 'Continue from level {n}',

  // 화면 읽기 프로그램에 읽어 주는 말
  '위에 다른 판이 덮고 있어요': 'Another plate is on top of it',
  '받침이 꽉 차서 더 뺄 나사가 없어요. 되돌리거나 받침을 더하세요': 'The tray is full and no screw can go. Undo or add a spot',
  '나사 {left}개 남음': ({ left }) => `${s(left, 'screw', 'screws')} left`,
  '되돌리기를 다 썼어요': 'No undos left',
  '한 수 되돌렸어요. 되돌리기 {n}번 남음': ({ n }) => `Move undone. ${s(n, 'undo', 'undos')} left`,
  '받침 칸을 하나 더 놓았어요': 'Added a tray spot',
  '이제 남은 나사는 알아서 빠져요': 'Nothing left to decide, so the rest come out on their own',
  '{n}단계 통과! {moves}번 만에 다 뺐어요. 화면을 누르면 다음 단계': ({ n, moves }) => `Level ${n} cleared in ${s(moves, 'move', 'moves')}. Tap for the next level`,
  '{n}단계 처음부터': 'Level {n} from the start',
  '지난번 {n}단계까지 했어요. 이어서 할지, 1단계부터 다시 할지 고르세요': 'You got to level {n} last time. Continue, or start over from level 1?',
  '1단계부터 다시 합니다': 'Starting over from level 1',
  '가려진 나사': 'Covered screw',
  '뺄 수 있는 나사': 'Free screw',
}
