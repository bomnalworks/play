// 영어 페이지 공통 조각 - 여러 페이지의 머리·발·모드 줄·게임 이름. 페이지 사전을 먼저 바꾸고 남은 것을 이것으로 바꾼다.
// 조각은 한국어 페이지 HTML 을 그대로 잘라 온 글이어야 한다 (빌드가 못 찾으면 알려 준다).
export default [
  // 머리
  ['<a class="skip" href="#main">본문으로 건너뛰기</a>', '<a class="skip" href="#main">Skip to content</a>'],
  ['봄날 운세 오락실 <span class="brand-sub"><a href="https://bomnalworks.com/">봄날웍스</a> · 놀이</span>', 'Bomnal Arcade <span class="brand-sub"><a href="https://bomnalworks.com/">Bomnal Works</a> · Play</span>'],
  ['<nav class="nav" aria-label="메뉴">', '<nav class="nav" aria-label="Menu">'],
  ['aria-current="page">추억의 게임</a>', 'aria-current="page">Games</a>'],
  ['\n      <a href="/tojeong/">2027 토정비결</a>', ''], // 토정비결은 한국어로만
  ['<a href="https://bomnalworks.com/" class="nav-home">봄날웍스 홈 ↗</a>', '<a href="https://bomnalworks.com/" class="nav-home">Bomnal Works ↗</a>'],

  // 발
  [
    '<p>봄날 운세 오락실 · <a href="https://bomnalworks.com" rel="noopener">봄날웍스</a> · <a href="https://bomnalworks.com/privacy" rel="noopener">개인정보처리방침</a></p>',
    '<p>Bomnal Arcade · <a href="https://bomnalworks.com" rel="noopener">Bomnal Works</a> · <a href="https://bomnalworks.com/privacy#english" rel="noopener">Privacy</a></p>',
  ],
  ['<p class="small">봄날의곰 (Bomnal Works) · 사업자등록번호 264-01-02496 · contact@bomnalworks.com</p>', '<p class="small">Bomnal Works (봄날의곰) · Korean business registration no. 264-01-02496 · contact@bomnalworks.com</p>'],

  // 게임 페이지 공통
  ['<meta property="og:site_name" content="봄날 운세 오락실" />', '<meta property="og:site_name" content="Bomnal Arcade" />'],
  [' - 봄날 운세 오락실', ' - Bomnal Arcade'],
  ['<div class="modes" role="group" aria-label="모드">', '<div class="modes" role="group" aria-label="Mode">'],
  ['id="mode-normal" aria-pressed="true">보통</button>', 'id="mode-normal" aria-pressed="true">Normal</button>'],
  ['id="mode-expert" aria-pressed="false">전문가 ⏱</button>', 'id="mode-expert" aria-pressed="false">Expert ⏱</button>'],
  ['id="sound" aria-pressed="true">소리 켜짐</button>', 'id="sound" aria-pressed="true">Sound on</button>'],
  ['<h2 id="howto-title">놀이 방법</h2>', '<h2 id="howto-title">How to play</h2>'],
  ['<h2 id="notes-title">알려 드립니다</h2>', '<h2 id="notes-title">Good to know</h2>'],

  // 게임 이름 (홈 목록·제목 등에 남은 것)
  ['봄날 물감 퍼즐', 'Bomnal Paint Puzzle'],
  ['봄날 화살 퍼즐', 'Bomnal Arrow Puzzle'],
  ['봄날 뱀 게임', 'Bomnal Snake'],
  ['봄날 블록 퍼즐', 'Bomnal Block Puzzle'],
  ['봄날 너구리', 'Bomnal Raccoon'],
  ['봄날 스도쿠', 'Bomnal Sudoku'],
  ['봄날 리버시', 'Bomnal Reversi'],
  ['봄날 틱택토', 'Bomnal Tic-Tac-Toe'],
  ['봄날 짝맞추기', 'Bomnal Memory Match'],
  ['봄날 종이비행기', 'Bomnal Paper Plane'],
]
