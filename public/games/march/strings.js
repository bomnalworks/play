// 봄날 숫자 행진 화면 글자 사전 - 한국어 원문이 열쇠다 (쓰는 법은 js/lang.js)

const s = (n, one, many) => `${n} ${n === 1 ? one : many}`

export const en = {
  '봄날 숫자 행진': 'Bomnal Number March',

  // 90초 모드
  '90초 게임': '90-Second Game',
  '90초 게임. 화면을 누르면 시작': '90-second game. Tap the board to start',
  '1단계부터 · {s}초 동안 단계를 이어 가요': 'From level 1 · Clear levels back to back for {s} seconds',
  '적 군단 +{horde} · 대장 +{castle} · 전멸 −{wipe}': 'Horde +{horde} · Captain +{castle} · Wipe −{wipe}',
  '여유모드': 'Relaxed mode',
  '시작! {s}초 동안 단계를 이어 가며 점수를 모으세요': 'Go! Clear levels and score for {s} seconds',
  '{n}점': '{n} pts',
  '{n}단계 통과! +{bonus}점': 'Level {n} cleared! +{bonus} pts',
  '{n}단계 통과! 다음 단계로 갑니다': 'Level {n} cleared! On to the next level',
  '전멸 −{n}점, 같은 단계를 처음부터 다시 갑니다': 'Wiped out −{n} pts. Restarting the same level',
  '전멸 −{n}점 · 같은 단계를 처음부터': 'Wiped out −{n} pts · Same level again',
  '90초 끝 · {n}단계까지': 'Time’s up · Reached level {n}',
  '90초 끝! {score}점, {n}단계까지 갔어요. 화면을 누르면 한 번 더': ({ score, n }) => `Time’s up! ${score} pts, reached level ${n}. Tap to play again`,
  '눌러서 한 번 더': 'Tap to play again',
  '내 최고 {n}점': 'Your best: {n} pts',
  '내 최고 기록이에요': 'New personal best',

  // 판 위 글자 (캔버스)
  '{n}단계': 'Level {n}',
  '{n}단계 통과': 'Level {n} cleared',
  '눌러서 출발': 'Tap to march',
  '눌러서 다시': 'Tap to retry',
  '눌러서 다음 단계 →': 'Tap for the next level →',
  '병사 {n}': 'Soldiers {n}',
  '병사 {n} · 화력 ×{p}': 'Soldiers {n} · Power ×{p}',
  '병사 {n} 남음': '{n} soldiers left',
  '병사 {n}명 남기고': ({ n }) => `${s(n, 'soldier', 'soldiers')} left`,
  '병사 +{n}': 'Soldiers +{n}',
  '화력 ×{p}': 'Power ×{p}',
  '화력+{p}%': 'Power +{p}%',
  '대장 {n}': 'Captain {n}',
  '대장 0!': 'Captain down!',
  '대장과 맞붙었다!': 'Fighting the captain!',
  '맞붙었다!': 'Clash!',
  '뒤집혔다!': 'Flipped!',
  '적 군단 0!': 'Horde wiped out!',
  '적 군단 0! +{n}점': 'Horde wiped out! +{n} pts',
  '병사를 불려 적을 0으로 만드세요': 'Grow your army and bring every enemy to 0',
  '좌우로 끌어서 길을 고르세요': 'Drag left or right to pick a lane',
  '같은 길을 처음부터 다시 갑니다': 'Same road, from the start',

  // 진 까닭
  '병사가 다 사라졌어요': 'Your army is gone',
  '대장을 0으로 못 만들었어요': 'The captain held on',
  '적 군단에 밀렸어요': 'The horde pushed you back',

  // 단추·이어하기
  '지난번 {n}단계까지 했어요': 'Last time you reached level {n}',
  '지금까지 최고 {n}단계 통과': 'Best so far: level {n} cleared',
  '{n}단계부터 이어서': 'Continue from level {n}',

  // 화면 읽기 (보이지 않는 안내)
  '출발! 손가락을 좌우로 끌어 길을 고르세요': 'March! Drag left or right to pick a lane',
  '{n}단계 통과! 병사 {left}명 남았어요. 화면을 누르면 다음 단계': 'Level {n} cleared with {left} soldiers left. Tap for the next level',
  '화면을 누르면 이 단계를 처음부터': 'Tap to restart this level',
  '{n}단계 처음부터. 화면을 누르면 출발': 'Level {n} from the start. Tap to march',
  '화면을 누르면 출발': 'Tap to march',
  '지난번 {n}단계까지 했어요. 이어서 할지, 1단계부터 다시 할지 고르세요': 'Last time you reached level {n}. Continue, or start again from level 1',
  '1단계부터 다시 합니다': 'Starting again from level 1',
}
