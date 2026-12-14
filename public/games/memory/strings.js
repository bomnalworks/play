// 봄날 짝맞추기 화면 글자 사전 - 한국어 원문이 열쇠다 (쓰는 법은 js/lang.js)

const tries = (n) => `${n} ${n === 1 ? 'try' : 'tries'}`

export const en = {
  '봄날 짝맞추기': 'Bomnal Memory Match',
  '{n}단계': 'Stage {n}',
  // 카드 그림 묶음 (logic.js THEMES 의 name)
  '아기자기': 'Cute',
  '학생': 'Students',
  '추억': 'Retro',

  // 판 아래 한 줄
  '잘 봐 두세요 - {n}초 뒤에 덮습니다': 'Memorize them - the cards flip over in {n}s',
  '전문가 {n}단계': 'Expert stage {n}',
  '{time} 안에': 'within {time}',
  '최고 {time}': 'best {time}',
  '{n}단계 최고 기록 {time} · 최소 {tries}번': ({ n, time, tries: k }) => `Stage ${n} best: ${time} · fewest ${tries(k)}`,
  '{n}단계 - 첫 기록을 남겨 보세요': 'Stage {n} - set your first record',
  '다 찾았어요! {time}': 'All found! {time}',
  '{n}번': ({ n }) => tries(n),
  '{s}초 남기고': '{s}s left',
  '최고 기록': 'new best',
  '🔥 {n}연속 짝!': '🔥 {n}x streak!',
  '시간·횟수 모두 최고 기록': 'best time and fewest tries',
  '최소 횟수 기록': 'fewest tries yet',
  '곧 {n}단계': 'stage {n} is next',
  '공유를 마치면 단계를 고르거나 다시를 누르세요': 'When you’re done sharing, pick a stage or tap Restart',
  '멈춰 두었어요. 이어서 하기를 누르세요.': 'Paused. Tap Resume to carry on.',

  // 전문가 덮개
  '짝 {pairs}개 · {s}초 안에 (미리 보기 {peek}초 뒤부터)': '{pairs} pairs · {s}s limit (clock starts after a {peek}s preview)',
  '눌러서 시작': 'Tap to start',
  '전문가 {n}단계 - 누르면 미리 보기 뒤 시계가 돕니다': 'Expert stage {n} - tap, and the clock starts after the preview',
  '시간이 다 됐어요': 'Time’s up',
  '짝 {found}/{pairs} · {n}단계를 처음부터 다시 합니다': '{found}/{pairs} pairs found · stage {n} starts over',
  '눌러서 다시': 'Tap to retry',
  '시간이 다 됐어요. 누르면 {n}단계를 처음부터 다시 합니다': 'Time’s up. Tap to restart stage {n}',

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
  '⏱ {s}초': '⏱ {s}s',
}
