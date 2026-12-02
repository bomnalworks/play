// 공용 모듈(share·record·scores·sound)의 화면 글자 사전. 한국어 원문이 열쇠다 (쓰는 법은 lang.js).
// 광고(ad.js)는 한국어 페이지에만 뜨니 여기 없다.

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export const en = {
  // 게임 이름 (공유 카드·명예의 전당)
  '봄날 종이비행기': 'Bomnal Paper Plane',
  '봄날 너구리': 'Bomnal Raccoon',
  '봄날 블록 퍼즐': 'Bomnal Block Puzzle',
  '봄날 스도쿠': 'Bomnal Sudoku',
  '봄날 짝맞추기': 'Bomnal Memory Match',
  '봄날 화살 퍼즐': 'Bomnal Arrows',
  '봄날 물감 퍼즐': 'Bomnal Paint Sort',
  '봄날 뱀 게임': 'Bomnal Snake', // 뱀 게임은 아직 한국어 페이지만 있다 (순위 규칙 이름표라 사전에는 둔다)

  // share.js - 기록 공유
  '보통': 'Normal',
  '전문가': 'Expert',
  '오늘의 판': 'Daily',
  '봄날 운세 오락실': 'Bomnal Arcade',
  '봄날웍스 · 놀이': 'Bomnal Works · Play',
  '설치 없이 바로 한 판 · 내 기록 넘어 보기': 'No install. Just play · Beat my score',
  // 기록 카드 도발 한마디 (share.js TAUNTS)
  '덤벼 봐. 이 기록 넘을 수 있어?': 'Bring it. Can you beat this?',
  '나보다 잘하면 인정한다': 'Beat me and I’ll admit it.',
  '한 판이면 된다고? 해 봐': 'Think one try is enough? Go on.',
  '도전장 보냄. 받을 거지?': 'Challenge sent. You in?',
  '이거 넘기면 진짜 고수': 'Beat this and you’re a pro.',
  '너도 해 봐. 생각보다 어렵다': 'Your turn. It’s harder than it looks.',
  '이 구역 1등은 나!': 'Top of the board: me!',
  '최고 기록 갱신. 따라올 테면 와 봐': 'New personal best. Catch me if you can.',
  '오늘 손이 좀 풀렸다. 덤벼 봐': 'On a roll today. Bring it.',
  '내 기록 깰 사람 손?': 'Who’s going to break my record?',
  '전문가 모드다. 덤빌 사람?': 'Expert mode. Who’s in?',
  '전문가 모드로 이만큼. 따라올 수 있어?': 'This far on Expert. Can you keep up?',
  '기록 공유': 'Share result',
  '내 기록 이미지': 'My result image',
  '폰에서는 공유 창에서 인스타그램·스레드·페이스북·틱톡을 바로 고를 수 있습니다. PC 에서는 인스타그램·틱톡에 바로 올릴 수 없어, 이미지를 저장한 뒤 올려 주세요.':
    'On a phone, the share sheet lets you pick Instagram, Threads, Facebook or TikTok directly. On a computer, Instagram and TikTok can’t take posts from a web page, so save the image and upload it in the app.',
  '이미지 저장': 'Save image',
  '링크 복사': 'Copy link',
  '스레드에 글쓰기': 'Post to Threads',
  '페이스북에 링크': 'Post to Facebook',
  '닫기': 'Close',
  '링크를 복사했어요.': 'Link copied.',

  // record.js - 내 전적
  '{n}전': ({ n }) => `${plural(n, 'game', 'games')}:`,
  '{n}승': '{n}W',
  '{n}무': '{n}D',
  '{n}패': '{n}L',
  '{n}연승 중': '{n}-win streak',
  '최고 {n}연승': 'best {n} in a row',
  '내 전적': 'My record',
  '난이도': 'Level',
  '전적': 'Record',
  '승률': 'Win rate',
  '연승': 'Streak',
  '이 브라우저에만 남습니다. 승률은 비긴 판을 빼고 셉니다. 연승은 지거나 비기거나, 판 도중에 새 판을 열면 끊깁니다.':
    'Saved only in this browser. Win rate leaves out draws. A streak ends when you lose, draw, or start a new game midway.',
  '{level} - 아직 전적이 없어요': '{level} - no games yet',

  // scores.js - 명예의 전당
  '점': ' pts',
  '{n}레벨': 'Level {n}',
  '{n}단계': 'Stage {n}',
  '{n}단계 · {time}': 'Level {n} · {time}', // 화살·물감·뱀 순위 (게임 화면이 Level 이라 맞춘다)
  '보통 리그': 'Normal league',
  '전문가 리그': 'Expert league',
  '오늘의 판 · {m}월 {d}일': ({ m, d }) => `Daily · ${MONTHS[m - 1]} ${d}`,
  '명예의 전당': 'Hall of Fame',
  '순위에 들면 이니셜 3글자를 남길 수 있습니다. 이니셜·점수·날짜만 서버에 저장합니다.':
    'Make the top 5 and you can leave your initials. Only the initials, score and date are stored on the server.',
  '명예의 전당에 들었어요!': 'You made the Hall of Fame!',
  '이니셜 3글자 (영문·숫자)': 'Initials, up to 3 (A–Z, 0–9)',
  '안 남기기': 'Skip',
  '남기기': 'Submit',
  '영문이나 숫자 1~3글자로 넣어 주세요.': 'Enter 1 to 3 letters or digits.',
  '올리는 중…': 'Submitting…',
  '지금은 올리지 못했어요. 잠시 뒤 다시 눌러 주세요.': 'Couldn’t submit just now. Please try again in a moment.',

  // sound.js
  '소리 켜짐': 'Sound on',
  '소리 꺼짐': 'Sound off',
}
