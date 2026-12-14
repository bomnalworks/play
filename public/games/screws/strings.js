// 봄날 나사 풀기 화면 글자 사전 - 한국어 원문이 열쇠다 (쓰는 법은 js/lang.js)

const s = (n, one, many) => `${n} ${n === 1 ? one : many}`

export const en = {
  '봄날 나사 풀기': 'Bomnal Screw Puzzle',
  '전문가': 'Expert',

  // 판 위 글자 (캔버스)
  '+{s}초': '+{s}s',
  '완벽해요!': 'Perfect!',
  '🧰 공구함 완성!': '🧰 Toolbox filled!',
  '통과!': 'Cleared!',
  '{n}단계': 'Level {n}',
  '{n}단계 통과': 'Level {n} cleared',
  '시간이 다 됐어요': 'Time’s up',
  '같은 판을 처음부터 다시 합니다': 'Same board, from the start',
  '눌러서 다시': 'Tap to retry',
  '눌러서 다음 단계 →': 'Tap for the next level →',
  '눌러서 시작': 'Tap to start',
  '나사 {n}개': ({ n }) => s(n, 'screw', 'screws'),
  '{s}초 안에': '{s}s limit',
  '이 단계부터: {rules}': 'From this level: {rules}',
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

  // 통과 한 줄 (통과 화면·공유 카드)
  '{n}번 만에': ({ n }) => s(n, 'move', 'moves'),
  '도움 없이': 'no help',
  '받침 더하기': 'extra spot',
  '{s}초 남기고': '{s}s left',

  // 위 줄·버튼
  '되돌리기 {n}': 'Undo {n}',
  '받침 더하기 {n}': 'Add spot {n}',
  '다시': 'Restart',
  '한 번 더': 'Tap again',
  '⏱ {s}초': '⏱ {s}s',

  // 이어서 할까요?
  '{mode}지난번 {n}단계까지 했어요': ({ mode, n }) => `Last time you reached ${mode ? 'expert ' : ''}level ${n}`,
  '지금까지 최고 {n}단계 통과': 'Best so far: level {n} cleared',
  '{n}단계부터 이어서': 'Continue from level {n}',

  // 화면 읽기 프로그램에 읽어 주는 말
  '시작! {s}초 안에 나사 {n}개를 빼세요': 'Go! Remove {n} screws in {s} seconds',
  '위에 다른 판이 덮고 있어요': 'Another plate is on top of it',
  '받침이 꽉 차서 더 뺄 나사가 없어요. 되돌리거나 받침을 더하세요': 'The tray is full and no screw can go. Undo or add a spot',
  '나사 {left}개 남음': ({ left }) => `${s(left, 'screw', 'screws')} left`,
  '되돌리기를 다 썼어요': 'No undos left',
  '한 수 되돌렸어요. 되돌리기 {n}번 남음': ({ n }) => `Move undone. ${s(n, 'undo', 'undos')} left`,
  '받침 칸을 하나 더 놓았어요': 'Added a tray spot',
  '이제 남은 나사는 알아서 빠져요': 'Nothing left to decide, so the rest come out on their own',
  '{n}단계 통과! {moves}번 만에 다 뺐어요. 화면을 누르면 다음 단계': ({ n, moves }) => `Level ${n} cleared in ${s(moves, 'move', 'moves')}. Tap for the next level`,
  '시간이 다 됐어요. 화면을 누르면 이 단계를 처음부터': 'Time’s up. Tap to restart this level',
  '화면을 누르면 시작': 'Tap the board to start',
  '{n}단계 처음부터': 'Level {n} from the start',
  '지난번 {n}단계까지 했어요. 이어서 할지, 1단계부터 다시 할지 고르세요': 'You got to level {n} last time. Continue, or start over from level 1?',
  '1단계부터 다시 합니다': 'Starting over from level 1',
  '가려진 나사': 'Covered screw',
  '뺄 수 있는 나사': 'Free screw',
}
