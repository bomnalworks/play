// 봄날 블록 퍼즐 영어 페이지 사전 (한국어 페이지: public/games/blocks/index.html)
export const page = '/games/blocks/'

export default [
  [
    '<meta name="description" content="90초 블록 퍼즐. 아래 조각 세 개를 끌어다 8×8 판에 놓고, 가로·세로 줄을 채워 지우며 점수를 모으세요. 조각 순서는 모두에게 같습니다." />',
    '<meta name="description" content="A 90-second block puzzle. Drag the three pieces below onto the 8×8 board, fill rows or columns to clear them and rack up points. Everyone gets the same pieces in the same order." />',
  ],
  [
    '<meta property="og:description" content="90초 동안 조각을 끌어다 놓고 줄을 채워 지우며 점수를 모으는 블록 퍼즐." />',
    '<meta property="og:description" content="A block puzzle where you drag pieces onto the board and clear lines for points in 90 seconds." />',
  ],
  [
    '<p class="lead intro"><strong>90초 동안 아래 조각을 끌어다 판에 놓으세요.</strong> 가로나 세로 한 줄이 다 차면 지워집니다. 첫 조각을 놓는 순간 시계가 돕니다.</p>',
    '<p class="lead intro"><strong>Drag the pieces below onto the board for 90 seconds.</strong> When a whole row or column fills up, it clears. The clock starts when you place the first piece.</p>',
  ],
  ['id="best">최고 0</span>', 'id="best">Best 0</span>'],
  ['id="new">새 판</button>', 'id="new">New</button>'],
  ['id="mode-90" aria-pressed="true">90초</button>', 'id="mode-90" aria-pressed="true">90 sec</button>'],
  ['id="mode-practice" aria-pressed="false">연습</button>', 'id="mode-practice" aria-pressed="false">Practice</button>'],
  [
    'aria-label="봄날 블록 퍼즐 게임 화면. 아래 조각을 끌어다 위 판에 놓습니다. 자판으로는 1·2·3 조각 고르기, 방향키 옮기기, 엔터 놓기."',
    'aria-label="Bomnal Block Puzzle board. Drag a piece from below onto the board above. On a keyboard: 1, 2, 3 choose a piece, arrow keys move it, Enter places it."',
  ],

  // 놀이 방법
  [
    '<dt>놓기</dt><dd>판 아래 조각 세 개 중 하나를 <strong>손가락(마우스)으로 끌어다</strong> 판 빈 곳에 놓습니다. 들어갈 자리면 판에 옅은 그림자가 보입니다. 폰에서는 손가락에 가리지 않게 조각이 손가락보다 조금 위에 뜹니다.</dd>',
    '<dt>Placing</dt><dd><strong>Drag one of the three pieces</strong> below the board (with a finger or the mouse) onto an empty spot. If it fits, a faint shadow shows on the board. On a phone the piece floats a little above your finger so you can see it.</dd>',
  ],
  [
    '<dt>지우기</dt><dd><strong>가로 한 줄이나 세로 한 줄이 다 차면</strong> 그 줄이 지워집니다. 가로·세로가 함께 차면 함께 지워집니다. 놓기 전에 지워질 줄이 밝게 보입니다.</dd>',
    '<dt>Clearing</dt><dd><strong>When a whole row or column is full</strong>, it clears. If a row and a column fill at once, both clear. Lines about to clear light up before you drop the piece.</dd>',
  ],
  [
    '<dt>새 조각</dt><dd>세 개를 다 놓으면 새 세 개가 나옵니다. 조각은 돌릴 수 없습니다. <strong>남은 조각 중 어느 것도 놓을 데가 없으면 끝</strong>입니다. 놓을 데가 없는 조각은 흐리게 보입니다.</dd>',
    '<dt>New pieces</dt><dd>Place all three and three new ones appear. Pieces can’t be rotated. <strong>The game ends when none of the remaining pieces fit anywhere.</strong> Pieces with no room are shown faded.</dd>',
  ],
  [
    '<dt>점수</dt><dd>놓은 칸 수만큼 1점씩. 한 번에 지운 줄 수에 따라 1줄 10 · 2줄 30 · 3줄 60 · 4줄 100점…. <strong>연달아 지우면 콤보</strong>가 붙어 줄 점수가 2배, 3배로 커집니다. 세 번 연달아 못 지우면 콤보가 끊깁니다. 판을 싹 비우면 150점을 더 줍니다.</dd>',
    '<dt>Score</dt><dd>1 point for every square you place. Lines cleared at once score 10 for 1 · 30 for 2 · 60 for 3 · 100 for 4, and so on. <strong>Keep clearing for a combo</strong> that doubles, then triples the line score. Miss three placements in a row and the combo breaks. Clear the whole board for 150 bonus points.</dd>',
  ],
  [
    '<dt>90초 모드</dt><dd>메인 모드입니다. <strong>첫 조각을 놓는 순간부터 90초</strong> 동안 점수를 모읍니다. 시간이 끝나면 <strong>부분 진행까지</strong> 점수로 셉니다. 조각 순서는 <strong>모두에게 같습니다</strong>(하나도 들어가지 않는 묶음은 다시 뽑습니다). 놓을 곳이 없어지면 그 자리에서 끝납니다. 다른 탭을 보는 동안은 시계가 멈춥니다. 여유모드에서는 시간이 35% 늘어나지만 글로벌 순위에는 오르지 않습니다.</dd>',
    '<dt>90-second mode</dt><dd>The main mode. Score as much as you can in <strong>90 seconds from the moment you place the first piece</strong>. When time runs out, <strong>partial progress still counts</strong>. The piece order is <strong>the same for everyone</strong> (a set where nothing fits is redrawn). If there is nowhere left to place, the game ends on the spot. The clock pauses while you’re on another tab. Relaxed mode gives 35% more time but doesn’t count for the global leaderboard.</dd>',
  ],
  [
    '<dt>연습 모드</dt><dd>기존 보통 모드입니다. 시간 제한 없이 천천히 두고, 하던 판은 창을 닫았다 와도 이어집니다. 연습 기록은 순위에 오르지 않습니다.</dd>',
    '<dt>Practice mode</dt><dd>The old normal mode. No time limit, and a game in progress is still there when you come back. Practice scores don’t count for the leaderboard.</dd>',
  ],
  [
    '<dt>명예의 전당</dt><dd><strong>90초 리그</strong> 하나입니다. 90초 점수가 높을수록 위입니다. 순위에 들면 이니셜을 남길 수 있습니다. <strong>연습 모드는 순위에서 빠지고</strong>, 여유모드 기록도 글로벌 순위에 오르지 않습니다.</dd>',
    '<dt>Hall of Fame</dt><dd>One <strong>90-second league</strong>: the higher your 90-second score, the higher you rank. Make the board and you can leave your initials. <strong>Practice mode is excluded</strong>, and relaxed-mode scores don’t reach the global leaderboard either.</dd>',
  ],
  [
    '<dt>요령</dt><dd>큰 조각(3×3 네모, 1×5 막대)이 들어갈 자리를 늘 하나쯤 비워 두세요. 가운데보다 가장자리부터 채우면 오래 버팁니다.</dd>',
    '<dt>Tips</dt><dd>Always keep a space open for the big pieces (the 3×3 square and the 1×5 bar). Filling from the edges rather than the middle keeps you going longer.</dd>',
  ],
  [
    '<dt>자판</dt><dd>1·2·3 조각 고르기 · 방향키 옮기기 · 엔터(스페이스) 놓기 · Esc 내려놓기 · M 소리</dd>',
    '<dt>Keyboard</dt><dd>1 · 2 · 3 choose a piece · Arrow keys move it · Enter (Space) places it · Esc puts it back · M sound</dd>',
  ],

  // 알려 드립니다
  ['<li>90초 모드 조각 순서는 정해져 있어 <strong>모두에게 같은 순서</strong>로 나옵니다. 연습 조각은 판마다 이 브라우저에서 새로 뽑습니다.</li>', '<li>In 90-second mode the piece order is fixed, so <strong>everyone gets the same order</strong>. Practice pieces are drawn fresh in this browser for every game.</li>'],
  [
    '<li>연습 하던 판과 최고 점수, 고른 모드는 <strong>이 브라우저에만</strong> 남습니다. 최고 점수는 90초·연습 따로 남고, 90초 모드는 하던 판을 저장하지 않습니다. <strong>명예의 전당</strong>(90초 리그)에 이니셜을 남길 때만 이니셜·점수·날짜를 순위표 서버에 저장합니다.</li>',
    '<li>Your practice game in progress, best scores and chosen mode are saved <strong>only in this browser</strong>. Best scores are kept separately for 90-second and practice, and 90-second mode doesn’t save a game in progress. Only when you leave your initials in the <strong>Hall of Fame</strong> (90-second league) are the initials, score and date stored on the leaderboard server.</li>',
  ],
  [
    '<li>\'기록 공유\'를 누르면 기록 이미지를 <strong>이 브라우저에서 만들어</strong> 고르신 앱(인스타그램·틱톡·스레드 등)으로 바로 보냅니다. 봄날웍스 서버로는 보내지 않습니다.</li>',
    '<li>When you tap ‘Share result’, the image is <strong>made in this browser</strong> and goes straight to the app you pick (Instagram, TikTok, Threads and so on). Nothing is sent to Bomnal Works’ servers.</li>',
  ],
  [
    '<li>방문 통계를 보려고 Google 애널리틱스 쿠키를 씁니다. 시작·끝났다는 사실만 집계하며 <strong>점수나 조작은 보내지 않습니다.</strong></li>',
    '<li>We use Google Analytics cookies to count visits. Only the fact that a game started or ended is counted; <strong>your score and moves are not sent.</strong></li>',
  ],
]
