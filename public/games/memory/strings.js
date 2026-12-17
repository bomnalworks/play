// 봄날 짝맞추기 화면 글자 사전 - 한국어 원문이 열쇠다 (쓰는 법은 js/lang.js)

const tries = (n) => `${n} ${n === 1 ? 'try' : 'tries'}`

export const en = {
  '봄날 짝맞추기': 'Bomnal Memory Match',
  '{n}단계': 'Stage {n}',
  // 카드 그림 묶음 (logic.js THEMES 의 name)
  '아기자기': 'Cute',
  '학생': 'Students',
  '추억': 'Retro',

  // 90초 모드
  '90초 게임': '90-Second Game',
  '1단계부터 90초 동안 짝을 찾아 점수를 모으세요': 'Start at stage 1 and find pairs for points for 90 seconds',
  '최고 {n}점': 'Best {n} pts',
  '눌러서 시작': 'Tap to start',
  '90초 게임 - 누르면 미리 보기부터 시계가 돕니다': '90-second game - tap, and the clock runs from the preview',
  '{n}단계 - 같은 그림 두 장을 찾으세요': 'Stage {n} - find two matching cards',
  '{n}단계 통과! +{bonus}점': 'Stage {n} cleared! +{bonus} pts',
  '90초 끝!': 'Time’s up!',
  '{score}점 · {n}단계까지 갔어요': '{score} pts · reached stage {n}',
  '한 번 더': 'Play again',
  '90초 끝! {score}점, {n}단계까지 갔어요. 화면을 누르면 한 번 더':
    'Time’s up! {score} pts, reached stage {n}. Tap to play again',
  '{n}점': '{n} pts',
  '{n}단계까지 · 짝 {m}개': 'Reached stage {n} · {m} pairs',
  '여유모드': 'Relaxed mode',
  '{n}단계 · 짝 {found}/{pairs}': 'Stage {n} · {found}/{pairs} pairs',

  // 판 아래 한 줄 (연습)
  '잘 봐 두세요 - {n}초 뒤에 덮습니다': 'Memorize them - the cards flip over in {n}s',
  '{n}단계 최고 기록 {time} · 최소 {tries}번': ({ n, time, tries: k }) => `Stage ${n} best: ${time} · fewest ${tries(k)}`,
  '{n}단계 - 첫 기록을 남겨 보세요': 'Stage {n} - set your first record',
  '다 찾았어요! {time}': 'All found! {time}',
  '{n}번': ({ n }) => tries(n),
  '최고 기록': 'new best',
  '✈ {n}연속 짝!': '✈ {n}x streak!',
  '시간·횟수 모두 최고 기록': 'best time and fewest tries',
  '최소 횟수 기록': 'fewest tries yet',
  '곧 {n}단계': 'stage {n} is next',
  '공유를 마치면 단계를 고르거나 다시를 누르세요': 'When you’re done sharing, pick a stage or tap Restart',
  '멈춰 두었어요. 이어서 하기를 누르세요.': 'Paused. Tap Resume to carry on.',

  // 공유 카드
  '{n}번 뒤집어서': ({ n }) => tries(n),
  '{n}단계 {time}': 'Stage {n} in {time}',

  // 판·버튼
  '{n}번 카드 {state}': 'Card {n}, {state}',
  '그림 {n}': 'picture {n}',
  '뒤집힘': 'face down',
  '짝 찾음': 'matched',
  '짝 {found}/{pairs} · {tries}번': ({ found, pairs, tries: k }) => `${found}/${pairs} · ${tries(k)}`,
  '이어서 하기': 'Resume',
  '잠깐 멈춤': 'Pause',
}
