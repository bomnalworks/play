// 영어 페이지 공통 조각 - 여러 페이지의 머리·발·모드 줄·게임 이름. 페이지 사전을 먼저 바꾸고 남은 것을 이것으로 바꾼다.
// 조각은 한국어 페이지 HTML 을 그대로 잘라 온 글이어야 한다 (빌드가 못 찾으면 알려 준다).
export default [
  // 머리
  ['<a class="skip" href="#main">본문으로 건너뛰기</a>', '<a class="skip" href="#main">Skip to content</a>'],
  ['title="봄날웍스 메인으로 이동"', 'title="Go to Bomnal Works Home"'],
  ['<span>봄날웍스</span></a><a class="brand-sub" href="/">· 놀이</a>', '<span>Bomnal Works</span></a><a class="brand-sub" href="/">· Play</a>'],
  ['<nav class="site-nav" aria-label="봄날웍스 메뉴">', '<nav class="site-nav" aria-label="Bomnal Works Menu">'],
  ['<a href="https://bomnalworks.com/work">손</a>', '<a href="https://bomnalworks.com/work">Work</a>'],
  ['<a href="https://bomnalworks.com/books">책</a>', '<a href="https://bomnalworks.com/books">Books</a>'],
  ['<a href="https://bomnalworks.com/app">앱</a>', '<a href="https://bomnalworks.com/app">Apps</a>'],
  ['<a href="https://seo.bomnalworks.com/">도구</a>', '<a href="https://seo.bomnalworks.com/">SEO Tool</a>'],
  ['<a href="/" class="on" aria-current="page">놀이</a>', '<a href="/" class="on" aria-current="page">Play</a>'],
  ['<a href="https://bomnalworks.com/blog/">기록</a>', '<a href="https://bomnalworks.com/blog/">Blog</a>'],
  ['<button type="button" id="theme-toggle" class="theme-btn" data-dark="밝게" data-light="어둡게" aria-label="화면 밝기 전환">어둡게</button>', '<button type="button" id="theme-toggle" class="theme-btn" data-dark="Light" data-light="Dark" aria-label="Toggle theme">Dark</button>'],
  ['<nav class="play-tabs" aria-label="놀이 메뉴">', '<nav class="play-tabs" aria-label="Play Menu">'],
  ['aria-current="page">추억의 게임</a>', 'aria-current="page">Games</a>'],
  ['\n    <a href="/tojeong/">2027 토정비결</a>', ''], // 토정비결은 한국어로만

  // 발
  ['<span class="wordmark">BOMNALWORKS<small>봄날 운세 오락실 · 봄날웍스가 만듭니다</small></span>', '<span class="wordmark">BOMNALWORKS<small>Bomnal Arcade · made by Bomnal Works</small></span>'],
  ['>Facebook 봄날웍스</a>', '>Facebook Bomnal Works</a>'],
  ['설치도 가입도 없이, 눌러서 바로 한 판.<br />', 'No install, no sign-up. Tap and play.<br />'],
  ['문의 · <a href="mailto:contact@bomnalworks.com">', 'Contact · <a href="mailto:contact@bomnalworks.com">'],
  [
    '<a href="https://bomnalworks.com/" rel="noopener">봄날웍스 홈</a> · <a href="https://seo.bomnalworks.com/">무료 SEO 진단</a> · <a href="https://bomnalworks.com/privacy" rel="noopener">개인정보처리방침</a>',
    '<a href="https://bomnalworks.com/" rel="noopener">Bomnal Works</a> · <a href="https://seo.bomnalworks.com/">Free SEO check (Korean)</a> · <a href="https://bomnalworks.com/privacy#english" rel="noopener">Privacy</a>',
  ],
  ['<span>봄날의곰 (Bomnal Works)</span><span>사업자등록번호 264-01-02496</span>', '<span>Bomnal Works (봄날의곰)</span><span>Korean business registration no. 264-01-02496</span>'],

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
  ['봄날 나사 풀기', 'Bomnal Screw Puzzle'],
  ['봄날 숫자 행진', 'Bomnal Number March'],
  ['봄날 주차장', 'Bomnal Parking'],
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
