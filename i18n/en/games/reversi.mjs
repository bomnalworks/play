// 봄날 리버시 영어 페이지 사전 (한국어 페이지: public/games/reversi/index.html)
export const page = '/games/reversi/'

export default [
  [
    '<meta name="description" content="흑백 돌을 뒤집어 더 많이 차지하는 리버시. 초급·중급·고급 컴퓨터와 한 판. 둘 수 있는 자리가 보이고, 되돌리기도 됩니다." />',
    '<meta name="description" content="Free Reversi in your browser: flip black and white discs to own more of the board. Play the computer on easy, medium or hard. Legal moves are shown, and you can undo." />',
  ],
  ['<meta property="og:description" content="흑백 돌 뒤집기. 초급·중급·고급 컴퓨터와 한 판." />', '<meta property="og:description" content="Flip the discs. Play the computer on easy, medium or hard." />'],
  [
    '<p class="lead intro">상대 돌을 내 돌 사이에 끼우면 내 색으로 뒤집힙니다. 판이 다 찼을 때 <strong>돌이 더 많은 쪽</strong>이 이깁니다.</p>',
    '<p class="lead intro">Trap your opponent’s discs between yours and they flip to your color. When the board is full, <strong>whoever has more discs</strong> wins.</p>',
  ],
  ['aria-label="난이도 고르기"', 'aria-label="Choose a level"'],
  ['aria-label="내 돌 고르기"', 'aria-label="Choose your color"'],
  ['id="new">새 판</button>', 'id="new">New game</button>'],
  ['aria-label="리버시 판"', 'aria-label="Reversi board"'],
  ['id="undo">되돌리기</button>', 'id="undo">Undo</button>'],
  ['id="hints" aria-pressed="true">둘 곳 보기</button>', 'id="hints" aria-pressed="true">Show moves</button>'],

  // 놀이 방법
  [
    '<dt>두기</dt><dd>점이 찍힌 칸에만 둘 수 있습니다. 가로·세로·대각선으로 상대 돌을 내 돌 사이에 끼우면 <strong>끼인 돌이 모두 뒤집힙니다.</strong></dd>',
    '<dt>Placing</dt><dd>You can only play on squares marked with a dot. Trap your opponent’s discs between yours in a row, column or diagonal and <strong>every trapped disc flips.</strong></dd>',
  ],
  [
    '<dt>넘기기</dt><dd>둘 곳이 없으면 차례가 저절로 넘어갑니다. 둘 다 둘 곳이 없으면 판이 끝납니다.</dd>',
    '<dt>Passing</dt><dd>If you have no move, your turn passes automatically. When neither side can move, the game ends.</dd>',
  ],
  [
    '<dt>난이도</dt><dd><strong>초급</strong>은 눈앞의 돌만 봅니다. <strong>중급</strong>은 두 수 앞을, <strong>고급</strong>은 열 수 가까이 앞을 내다보고 끝판은 끝까지 읽습니다.</dd>',
    '<dt>Levels</dt><dd><strong>Easy</strong> only looks at the discs in front of it. <strong>Medium</strong> looks two moves ahead, and <strong>Hard</strong> looks nearly ten moves ahead and reads the endgame to the very end.</dd>',
  ],
  ['<dt>내 돌</dt><dd>흑이 먼저 둡니다. 백을 고르면 컴퓨터가 먼저 둡니다.</dd>', '<dt>Your color</dt><dd>Black moves first. If you pick White, the computer goes first.</dd>'],
  [
    '<dt>요령</dt><dd>네 귀퉁이는 한 번 잡으면 다시 뒤집히지 않습니다. 귀퉁이 바로 옆자리는 상대에게 귀를 내주기 쉽습니다.</dd>',
    '<dt>Tips</dt><dd>Once you take a corner, it can never be flipped back. The squares right next to a corner tend to hand that corner to your opponent.</dd>',
  ],
  [
    '<dt>되돌리기</dt><dd>내가 마지막으로 둔 수 직전으로 돌아갑니다. 몇 번이고 됩니다(보통 모드).</dd>',
    '<dt>Undo</dt><dd>Goes back to just before your last move. You can undo as often as you like (normal mode).</dd>',
  ],
  [
    '<dt>전문가 모드</dt><dd>내 차례마다 <strong>한 수 15초</strong> 안에 둬야 합니다. 시간이 다 되면 돌 수와 상관없이 그 판은 집니다. 그 난이도에서 전문가로 이길수록 2%씩 줄어(10연승 12.3초) 4초까지 짧아지고, 지거나 비기면 다시 15초. 컴퓨터가 두는 동안과 둘 곳이 없어 넘기는 차례에는 시계가 서 있고, 다른 탭을 보는 동안은 멈춥니다. 되돌리기는 없습니다. 전적은 보통과 따로 셉니다.</dd>',
    '<dt>Expert mode</dt><dd>On each turn you have <strong>15 seconds per move</strong>. If time runs out, you lose that game no matter how many discs you have. Each expert win in a row at that level cuts the time by 2% (12.3 seconds after 10 straight wins), down to 4 seconds; a loss or draw resets it to 15. The clock stops while the computer moves or when your turn is passed, and pauses while you’re on another tab. There’s no undo. Expert results are kept separately from normal.</dd>',
  ],
  [
    '<dt>기록 공유</dt><dd>판이 끝나면 판 위 \'기록 공유\'를 눌러 결과를 이미지로 인스타그램·틱톡·스레드 등에 올릴 수 있습니다. 이미지는 이 브라우저에서 만듭니다.</dd>',
    '<dt>Share result</dt><dd>When a game ends, tap ‘Share result’ on the board to post your result as an image to Instagram, TikTok, Threads and more. The image is made in this browser.</dd>',
  ],

  // 알려 드립니다
  [
    '<li>컴퓨터 상대는 <strong>이 브라우저 안에서</strong> 생각합니다. 서버로 아무것도 보내지 않습니다.</li>',
    '<li>The computer opponent thinks <strong>inside this browser</strong>. Nothing is sent to a server.</li>',
  ],
  [
    '<li>난이도별 전적(몇 전 몇 승, 연승, 보통·전문가 따로)과 모드 설정은 <strong>이 브라우저에만</strong> 남고, <strong>내 전적</strong> 칸에서 볼 수 있습니다. 서버로는 보내지 않습니다.</li>',
    '<li>Your record for each level (games, wins, streaks; normal and expert separately) and your mode setting are saved <strong>only in this browser</strong>, and you can see them under <strong>My record</strong>. Nothing is sent to a server.</li>',
  ],
  [
    '<li>방문 통계를 보려고 Google 애널리틱스 쿠키를 씁니다. 시작·끝냈다는 사실만 집계하며 <strong>수나 결과는 보내지 않습니다.</strong></li>',
    '<li>We use Google Analytics cookies to count visits. Only the fact that you started or finished a game is counted; <strong>your moves and results are not sent.</strong></li>',
  ],
]
