// 봄날 종이비행기 화면 글자 사전 - 한국어 원문이 열쇠다 (쓰는 법은 js/lang.js)

export const en = {
  '봄날 종이비행기': 'Bomnal Paper Plane',

  // 90초 모드
  '{n}점': '{n} pts',
  '최고 {n}점': 'Best {n} pts',
  '90초 동안 날아 점수를 모아요': 'Fly for 90 seconds and score',
  '90초 완주': '90-second finish',
  '90초 완주!': 'Finished the 90 seconds!',
  '90초 완주! {m}m': '90 seconds done! {m}m',
  '부딪혔어요': 'Crashed',
  '{m}m 에서 부딪혔어요': 'Crashed at {m}m',
  '아슬아슬 {k}회': '{k} close calls',
  '아슬아슬! +10점': 'Close call! +10 pts',
  '여유모드': 'Relaxed mode',
  '출발! {s}초 동안 날아 점수를 모으세요. 누르고 있으면 오릅니다': 'Go! Fly for {s} seconds and score. Hold to climb',
  '{why} {score}점, 최고 기록입니다': ({ why, score }) => `${why} ${score} pts, a new best`,
  '{why} {score}점, {m}m 날았어요. 최고 {best}점': ({ why, score, m, best }) => `${why} ${score} pts, flew ${m}m. Best ${best} pts`,
  '90초 모드. 출발하면 90초 시계가 돕니다': '90-second mode. The clock starts when you set off',
  '연습 모드. 순위에 오르지 않아요': 'Practice mode. It doesn’t count for the leaderboard',

  // 판 위 글자 (캔버스)
  '누르고 있으면 올라요': 'Hold to climb',
  '눌러서 시작': 'Tap to start',
  '눌러서 다시': 'Tap to retry',
  '최고 기록!': 'New best!',
  '최고 {n}m': 'Best {n}m',
  '아침 동굴': 'Morning Cave',
  '노을 협곡': 'Sunset Canyon',
  '별빛 동굴': 'Starlight Cave',
  '오로라 협곡': 'Aurora Gorge',
  '아슬아슬!': 'Close call!',

  // 공유 카드·위 줄
  '내 최고 기록': 'New personal best',

  // 버튼
  '시작': 'Start',
  '다시': 'Retry',

  // 화면 읽기 프로그램에 읽어 주는 말
  '출발! 누르고 있으면 오릅니다': 'Go! Hold to climb',
  '{n}m, 최고 기록입니다': '{n}m, a new best',
  '{n}m 에서 부딪혔어요. 최고 {best}m': 'Crashed at {n}m. Best {best}m',
}
