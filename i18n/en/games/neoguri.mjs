// 봄날 너구리 영어 페이지 사전 (한국어 페이지: public/games/neoguri/index.html)
export const page = '/games/neoguri/'

export default [
  [
    '<meta name="description" content="구멍을 뛰어넘고 과일을 다 먹는 1982년풍 오락실 게임. 배고픔 막대, 수수께끼 항아리, 뱀과 전갈. 설치 없이 브라우저에서 바로." />',
    '<meta name="description" content="A free 1982-style arcade game: jump the holes and eat all the fruit. Hunger bar, mystery pots, snakes and scorpions. Plays right in your browser, no install." />',
  ],
  [
    '<meta property="og:description" content="구멍을 뛰어넘고 과일을 다 먹는 1982년풍 오락실 게임. 배고픔 막대와 수수께끼 항아리." />',
    '<meta property="og:description" content="A 1982-style arcade game: jump the holes and eat all the fruit. Hunger bar and mystery pots." />',
  ],
  [
    '<p class="lead intro">사다리를 오르내리고 구멍을 뛰어넘으며 과일을 다 먹으세요. 배가 고파지기 전에, 뱀과 전갈을 피해서.</p>',
    '<p class="lead intro">Climb the ladders, jump the holes and eat all the fruit. Before you get too hungry, and out of reach of the snakes and scorpions.</p>',
  ],
  ['id="mode-expert" aria-pressed="false">전문가</button>', 'id="mode-expert" aria-pressed="false">Expert</button>'],
  [
    'aria-label="봄날 너구리 게임 화면. 화면을 밀거나, 아래 버튼이나 화살표 키로 움직입니다."',
    'aria-label="Bomnal Raccoon game screen. Swipe the screen, or use the buttons below or the arrow keys to move."',
  ],
  ['id="start">시작</button>', 'id="start">Start</button>'],
  ['id="pause">잠깐 멈춤</button>', 'id="pause">Pause</button>'],
  ['aria-label="위로 (사다리 오르기)">▲</button>', 'aria-label="Up (climb a ladder)">▲</button>'],
  ['aria-label="왼쪽">◀</button>', 'aria-label="Left">◀</button>'],
  ['aria-label="오른쪽">▶</button>', 'aria-label="Right">▶</button>'],
  ['aria-label="아래로 (사다리 내려가기)">▼</button>', 'aria-label="Down (climb down a ladder)">▼</button>'],
  ['aria-label="뛰기">뛰기</button>', 'aria-label="Jump">Jump</button>'],

  // 놀이 방법
  [
    '<dt>화면 밀기</dt><dd><strong>폰에서는 게임 화면을 손가락으로 밀어서</strong> 움직입니다. 좌우로 밀면 손을 뗄 때까지 걷고, 위아래로 밀면 사다리를 타고, <strong>오른쪽 위·왼쪽 위로 비스듬히 밀면 그쪽으로 뜁니다.</strong> 톡 치면 제자리에서 뜁니다</dd>',
    '<dt>Swiping</dt><dd><strong>On a phone, swipe the game screen with your finger</strong> to move. Swipe left or right to walk until you lift your finger, swipe up or down to use a ladder, and <strong>swipe diagonally up-right or up-left to jump that way.</strong> A quick tap jumps on the spot</dd>',
  ],
  ['<dt>움직이기</dt><dd>화살표 키 ←→ 또는 화면 아래 ◀▶ 버튼</dd>', '<dt>Moving</dt><dd>Arrow keys ←→ or the ◀▶ buttons below the screen</dd>'],
  ['<dt>사다리</dt><dd>사다리 앞에서 ▲▼ - 층을 오르내립니다</dd>', '<dt>Ladders</dt><dd>▲▼ in front of a ladder to go up or down a floor</dd>'],
  ['<dt>뛰기</dt><dd>스페이스 또는 뛰기 버튼</dd>', '<dt>Jumping</dt><dd>Space or the Jump button</dd>'],
  [
    '<dt>구멍</dt><dd>바닥이 끊긴 곳입니다. <strong>빠지면 죽습니다 - 반드시 뛰어서 넘으세요.</strong> 아래층으로 내려가는 길은 사다리뿐입니다</dd>',
    '<dt>Holes</dt><dd>Gaps in the floor. <strong>Fall in and you lose a life, so always jump over them.</strong> The only way down a floor is a ladder</dd>',
  ],
  [
    '<dt>압정</dt><dd>바닥에 박혀 있습니다. 밟으면 목숨이 하나 줄어요. 역시 뛰어서 넘습니다</dd>',
    '<dt>Tacks</dt><dd>Stuck in the floor. Step on one and you lose a life. Jump over these too</dd>',
  ],
  [
    '<dt>과일·채소</dt><dd>당근 50 · 버섯 60 · 사과 70 · 포도 80 · 수박 100점. <strong>한 판의 과일을 다 먹으면 다음 단계로</strong></dd>',
    '<dt>Fruit and veg</dt><dd>Carrot 50 · Mushroom 60 · Apple 70 · Grapes 80 · Watermelon 100 points. <strong>Eat all the fruit on a board to reach the next stage</strong></dd>',
  ],
  [
    '<dt>항아리</dt><dd>열어 봐야 압니다 - <strong>보너스 300점이거나, 뱀이 튀어나옵니다</strong></dd>',
    '<dt>Pots</dt><dd>You only know once you open one: <strong>a 300-point bonus, or a snake jumps out</strong></dd>',
  ],
  [
    '<dt>배고픔</dt><dd>위쪽 막대가 줄어듭니다. <strong>다 줄기 전에 한 판을 끝내야 해요.</strong> 과일을 먹으면 조금 찹니다</dd>',
    '<dt>Hunger</dt><dd>The bar at the top keeps shrinking. <strong>Finish the board before it runs out.</strong> Eating fruit fills it a little</dd>',
  ],
  [
    '<dt>뱀과 전갈</dt><dd>둘 다 사다리는 못 타고 제 층만 오갑니다. 전갈이 뱀보다 더 빠릅니다</dd>',
    '<dt>Snakes and scorpions</dt><dd>Neither can climb ladders; each stays on its own floor. Scorpions are faster than snakes</dd>',
  ],
  ['<dt>목숨</dt><dd>3개. 단계가 오를수록 적이 늘고 시간이 짧아집니다</dd>', '<dt>Lives</dt><dd>Three. The higher the stage, the more enemies and the less time</dd>'],
  [
    '<dt>전문가 모드</dt><dd>판 위 \'전문가\'를 고르면 <strong>모든 게 빨라집니다</strong> - 뱀·전갈도, 너구리 걸음도, 배고픔도. 1단계부터 1.1배, <strong>단계마다 2%씩 더 빨라져</strong> 2배까지. 판 모양은 같아서 뛰어넘을 수 없는 구멍은 없습니다. 지금 빠르기는 판 위 \'속도 ×1.10\'에 나옵니다. 최고 점수는 보통과 따로 남고, 명예의 전당은 보통 모드 기록만 받습니다</dd>',
    '<dt>Expert mode</dt><dd>Pick ‘Expert’ above the board and <strong>everything speeds up</strong>: the snakes and scorpions, the raccoon’s steps, and the hunger bar. It starts at 1.1× on stage 1 and <strong>gets 2% faster every stage</strong>, up to 2×. The boards are the same, so there’s no hole you can’t jump. The current speed shows above the board as ‘Speed ×1.10’. Your best score is kept separately from normal mode, and the Hall of Fame only takes normal-mode scores</dd>',
  ],
  ['<dt>그 밖에</dt><dd>P 잠깐 멈춤 · M 소리 끄기</dd>', '<dt>Other keys</dt><dd>P pause · M sound off</dd>'],

  // 알려 드립니다
  [
    '<li>1982년 오락실 게임의 <strong>규칙</strong>을 따라 봄날웍스가 새로 만든 게임입니다. 원작의 <strong>그림·소리·자료는 쓰지 않았고</strong>, 화면에 나오는 것은 모두 이 페이지에서 그립니다.</li>',
    '<li>Bomnal Works made this game from scratch, following the <strong>rules</strong> of a 1982 arcade game. <strong>No art, sound or data from the original is used</strong>; everything on screen is drawn by this page.</li>',
  ],
  [
    '<li>최고 점수(보통·전문가 따로)와 모드·소리 설정은 <strong>이 브라우저에만</strong> 남습니다. <strong>명예의 전당</strong>(보통 모드)에 이니셜을 남길 때만 이니셜·점수·날짜를 순위표 서버에 저장합니다.</li>',
    '<li>Your best score (normal and expert separately) and your mode and sound settings are saved <strong>only in this browser</strong>. Only when you leave your initials in the <strong>Hall of Fame</strong> (normal mode) are the initials, score and date stored on the leaderboard server.</li>',
  ],
  [
    '<li>놀이가 끝나면 \'기록 공유\'로 점수 이미지를 만들어 인스타그램·틱톡·스레드 등에 올릴 수 있습니다. 이미지는 이 브라우저에서 만들고, 봄날웍스 서버로 보내지 않습니다.</li>',
    '<li>When a game ends, ‘Share result’ makes an image of your score that you can post to Instagram, TikTok, Threads and so on. The image is made in this browser and is not sent to Bomnal Works’ servers.</li>',
  ],
  [
    '<li>방문 통계를 보려고 Google 애널리틱스 쿠키를 씁니다. 게임을 시작했는지·끝났는지만 집계하며 <strong>점수나 조작은 보내지 않습니다.</strong></li>',
    '<li>We use Google Analytics cookies to count visits. Only whether a game started or ended is counted; <strong>your score and moves are not sent.</strong></li>',
  ],
]
