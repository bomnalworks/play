// 봄날 틱택토 영어 페이지 사전 (한국어 페이지: public/games/tictactoe/index.html)
export const page = '/games/tictactoe/'

export default [
  [
    '<meta name="description" content="○✕ 세 줄 잇기 틱택토. 초급·중급·고급 컴퓨터와 한 판. 고급은 지지 않으니 비기면 잘한 겁니다." />',
    '<meta name="description" content="Free tic-tac-toe in your browser: three in a row with ○ and ✕. Play the computer on easy, medium or hard. Hard never loses, so a draw is a good result." />',
  ],
  ['<meta property="og:description" content="○✕ 세 줄 잇기. 초급·중급·고급 컴퓨터와 한 판." />', '<meta property="og:description" content="Three in a row with ○ and ✕. Play the computer on easy, medium or hard." />'],
  [
    '<p class="lead intro">가로·세로·대각선으로 <strong>내 ○ 세 개를 먼저 잇는 쪽</strong>이 이깁니다. 컴퓨터는 ✕ 를 둡니다.</p>',
    '<p class="lead intro"><strong>Be the first to line up three ○</strong> across, down or diagonally. The computer plays ✕.</p>',
  ],
  ['aria-label="난이도 고르기"', 'aria-label="Choose a level"'],
  ['aria-label="누가 먼저 둘지 고르기"', 'aria-label="Choose who goes first"'],
  ['aria-label="이번에 연달아 한 판들"', 'aria-label="Games played in a row this time"'],
  ['<b id="s-win">0</b>승</span>', '<b id="s-win">0</b>W</span>'],
  ['<b id="s-draw">0</b>무</span>', '<b id="s-draw">0</b>D</span>'],
  ['<b id="s-lose">0</b>패</span>', '<b id="s-lose">0</b>L</span>'],
  ['id="new">새 판</button>', 'id="new">New game</button>'],
  ['aria-label="틱택토 판"', 'aria-label="Tic-tac-toe board"'],

  // 놀이 방법
  ['<dt>두기</dt><dd>빈칸을 누르면 ○ 가 놓입니다. 컴퓨터가 ✕ 로 받습니다.</dd>', '<dt>Playing</dt><dd>Tap an empty square to place ○. The computer answers with ✕.</dd>'],
  [
    '<dt>이기기</dt><dd>가로·세로·대각선 어느 쪽이든 같은 표시 세 개를 먼저 이으면 이깁니다. 아홉 칸이 다 차면 비깁니다.</dd>',
    '<dt>Winning</dt><dd>The first to line up three of the same mark across, down or diagonally wins. If all nine squares fill up, it’s a draw.</dd>',
  ],
  [
    '<dt>난이도</dt><dd><strong>초급</strong>은 대충 둡니다 - 이길 자리도 자주 놓칩니다. <strong>중급</strong>은 이길 자리와 막을 자리는 보지만 두 갈래 함정은 못 봅니다. <strong>고급</strong>은 끝까지 읽어 <strong>절대 지지 않습니다</strong> - 비기면 잘한 겁니다.</dd>',
    '<dt>Levels</dt><dd><strong>Easy</strong> plays loosely and often misses a winning square. <strong>Medium</strong> sees where to win and where to block, but not a two-way trap. <strong>Hard</strong> reads every move to the end and <strong>never loses</strong>, so a draw is a good result.</dd>',
  ],
  [
    '<dt>먼저 두기</dt><dd>먼저 두는 쪽이 유리합니다. 컴퓨터 먼저를 고르면 더 어렵습니다.</dd>',
    '<dt>Going first</dt><dd>Going first is an advantage. Choose ‘Computer first’ for a harder game.</dd>',
  ],
  [
    '<dt>전문가 모드</dt><dd>내 차례마다 <strong>한 수 4초</strong> 안에 둬야 합니다. 시간이 다 되면 그 판은 집니다. 그 난이도에서 전문가로 이길수록 2%씩 줄어(10연승 3.3초) 1.5초까지 짧아지고, 지거나 비기면 다시 4초. 컴퓨터가 두는 동안은 시계가 서 있고, 다른 탭을 보는 동안은 멈춥니다. 전문가는 다음 판이 저절로 열리지 않으니 \'새 판\'을 누르세요. 전적은 보통과 따로 셉니다.</dd>',
    '<dt>Expert mode</dt><dd>On each turn you have <strong>4 seconds per move</strong>. If time runs out, you lose that game. Each expert win in a row at that level cuts the time by 2% (3.3 seconds after 10 straight wins), down to 1.5 seconds; a loss or draw resets it to 4. The clock stops while the computer moves and pauses while you’re on another tab. In expert mode the next game doesn’t start by itself, so tap ‘New game’. Expert results are kept separately from normal.</dd>',
  ],
  [
    '<dt>기록 공유</dt><dd>판이 끝나면 \'기록 공유\'를 눌러 결과를 이미지로 인스타그램·틱톡·스레드 등에 올릴 수 있습니다. 이미지는 이 브라우저에서 만듭니다.</dd>',
    '<dt>Share result</dt><dd>When a game ends, tap ‘Share result’ to post your result as an image to Instagram, TikTok, Threads and more. The image is made in this browser.</dd>',
  ],
  [
    '<dt>다음 판</dt><dd>판이 끝나면 잠시 뒤 새 판이 저절로 시작됩니다(보통 모드). 위의 승·무·패는 이번에 연달아 한 판들입니다.</dd>',
    '<dt>Next game</dt><dd>A new game starts by itself shortly after one ends (normal mode). The W·D·L above count the games you’ve played in a row this time.</dd>',
  ],
  [
    '<dt>자판</dt><dd>1~9 (숫자 키패드 배치: 7 8 9 / 4 5 6 / 1 2 3) · N 새 판 · M 소리</dd>',
    '<dt>Keyboard</dt><dd>1–9 (laid out like a number pad: 7 8 9 / 4 5 6 / 1 2 3) · N new game · M sound</dd>',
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
