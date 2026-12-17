// 봄날 틱택토 영어 페이지 사전 (한국어 페이지: public/games/tictactoe/index.html)
export const page = '/games/tictactoe/'

export default [
  [
    '<meta name="description" content="90초 틱택토 연전. 90초 동안 초급·중급·고급 컴퓨터와 판을 연달아 두며 점수를 모으세요. 선공은 판마다 교대, 한 수 6초. 고급은 지지 않으니 비기면 120점. 명예의 전당과 연습 모드." />',
    '<meta name="description" content="90-second tic-tac-toe sprint: play game after game against the computer (easy, medium or hard) and rack up points. First move alternates, 6 seconds per move. Hard never loses, so a draw is worth 120. Hall of fame and practice mode." />',
  ],
  ['<meta property="og:description" content="90초 동안 ○✕ 세 줄 잇기를 연달아. 이기면 100점, 고급과 비기면 120점." />', '<meta property="og:description" content="90 seconds of back-to-back tic-tac-toe. A win is 100 points, a draw against Hard is 120." />'],
  [
    '<p class="lead intro"><strong>90초 동안 판을 연달아 둡니다.</strong> 가로·세로·대각선으로 내 ○ 세 개를 먼저 이으면 이기고, 점수를 모읍니다. 컴퓨터는 ✕ 를 둡니다.</p>',
    '<p class="lead intro"><strong>90 seconds of back-to-back games.</strong> Be the first to line up three ○ across, down or diagonally to win and score. The computer plays ✕.</p>',
  ],
  ['aria-label="난이도 고르기"', 'aria-label="Choose a level"'],
  ['aria-label="누가 먼저 둘지 고르기"', 'aria-label="Choose who goes first"'],
  ['aria-label="이번에 연달아 한 판들"', 'aria-label="Games played in a row this time"'],
  ['<b id="s-win">0</b>승</span>', '<b id="s-win">0</b>W</span>'],
  ['<b id="s-draw">0</b>무</span>', '<b id="s-draw">0</b>D</span>'],
  ['<b id="s-lose">0</b>패</span>', '<b id="s-lose">0</b>L</span>'],
  ['id="mode-90" aria-pressed="true">90초</button>', 'id="mode-90" aria-pressed="true">90 sec</button>'],
  ['id="mode-practice" aria-pressed="false">연습</button>', 'id="mode-practice" aria-pressed="false">Practice</button>'],
  ['id="mode-expert" aria-pressed="false" hidden>전문가 ⏱</button>', 'id="mode-expert" aria-pressed="false" hidden>Expert ⏱</button>'],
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
    '<dt>90초 모드</dt><dd>메인 모드입니다. 빈칸을 누르면 <strong>90초 시계</strong>가 돌고 그 자리에 첫 ○ 가 놓입니다. 판이 끝나면 잠깐 뒤 <strong>다음 판이 저절로 열리고, 선공은 판마다 교대</strong>합니다(첫 판은 내가 먼저). 내 차례에 <strong>한 수 6초</strong>를 넘기면 그 판은 집니다. 시간이 끝나면 <strong>끝난 판까지만</strong> 점수로 셉니다. 다른 탭을 보는 동안은 시계가 멈춥니다. 여유모드에서는 시간이 35% 늘어나지만 글로벌 순위에는 오르지 않습니다.</dd>',
    '<dt>90-second mode</dt><dd>The main mode. Tap an empty square and the <strong>90-second clock</strong> starts with your first ○ in that square. When a game ends, <strong>the next one opens by itself and the first move alternates</strong> (you go first in the opening game). Take <strong>more than 6 seconds over a move</strong> and you lose that game. When time runs out, <strong>only finished games</strong> count. The clock pauses while you’re on another tab. In relaxed mode you get 35% more time, but the run doesn’t count for the global ranking.</dd>',
  ],
  [
    '<dt>점수</dt><dd>승 <strong>100점</strong>, 무 <strong>40점</strong>, 패 <strong>-20점</strong>(총점은 0 아래로 안 내려갑니다). <strong>고급은 절대 지지 않으니 고급과 비기면 120점</strong>입니다 - 초급·중급은 이겨서, 고급은 비겨서 번다고 보시면 됩니다. <strong>연승 보너스</strong>로 2연승부터 승점에 20점씩 더 붙어 최대 +100점까지 오르고, 비기거나 지면 연승이 끊깁니다.</dd>',
    '<dt>Scoring</dt><dd>A win is <strong>100 points</strong>, a draw <strong>40</strong>, a loss <strong>-20</strong> (your total never drops below 0). <strong>Hard never loses, so a draw against Hard is worth 120</strong> - earn your points by winning on Easy and Medium, and by drawing on Hard. A <strong>win-streak bonus</strong> adds 20 points per straight win from the second one, up to +100; a draw or loss breaks the streak.</dd>',
  ],
  [
    '<dt>연습 모드</dt><dd>기존 보통 모드입니다. 시간 제한 없이 한 판씩 두고, 연습 기록은 순위에 오르지 않습니다. 먼저 두는 쪽이 유리하니 컴퓨터 먼저를 고르면 더 어렵습니다(연습에서만 고를 수 있습니다).</dd>',
    '<dt>Practice mode</dt><dd>The old normal mode: one game at a time with no time limit, and practice results don’t count for the ranking. Going first is an advantage, so choose ‘Computer first’ for a harder game (practice only).</dd>',
  ],
  [
    '<dt>명예의 전당</dt><dd><strong>90초 리그</strong> 점수가 높을수록 위이고, 순위에 들면 이니셜을 남길 수 있습니다. <strong>연습 모드는 순위에서 빠지고</strong>, 여유모드 기록도 글로벌 순위에 오르지 않습니다.</dd>',
    '<dt>Hall of fame</dt><dd>The <strong>90-second league</strong> ranks by score, and you can leave your initials if you make the board. <strong>Practice doesn’t count</strong>, and neither do relaxed-mode runs.</dd>',
  ],
  [
    '<dt>전문가 (연습)</dt><dd>연습에서 켜는 전문가입니다. 내 차례마다 <strong>한 수 4초</strong> 안에 둬야 합니다. 시간이 다 되면 그 판은 집니다. 그 난이도에서 전문가로 이길수록 2%씩 줄어(10연승 3.3초) 1.5초까지 짧아지고, 지거나 비기면 다시 4초. 컴퓨터가 두는 동안은 시계가 서 있고, 다른 탭을 보는 동안은 멈춥니다. 전문가는 다음 판이 저절로 열리지 않으니 \'새 판\'을 누르세요. 전적은 연습 보통과 따로 셉니다.</dd>',
    '<dt>Expert (practice)</dt><dd>An expert switch inside practice. On each turn you have <strong>4 seconds per move</strong>. If time runs out, you lose that game. Each expert win in a row at that level cuts the time by 2% (3.3 seconds after 10 straight wins), down to 1.5 seconds; a loss or draw resets it to 4. The clock stops while the computer moves and pauses while you’re on another tab. In expert mode the next game doesn’t start by itself, so tap ‘New game’. Expert results are kept separately from practice normal.</dd>',
  ],
  [
    '<dt>기록 공유</dt><dd>90초가 끝나거나 연습 판이 끝나면 \'기록 공유\'를 눌러 결과를 이미지로 인스타그램·틱톡·스레드 등에 올릴 수 있습니다. 이미지는 이 브라우저에서 만듭니다.</dd>',
    '<dt>Share result</dt><dd>When the 90 seconds end, or a practice game finishes, tap ‘Share result’ to post your result as an image to Instagram, TikTok, Threads and more. The image is made in this browser.</dd>',
  ],
  [
    '<dt>다음 판</dt><dd>90초 모드는 판이 끝나면 0.6초 뒤 다음 판이 저절로 시작됩니다. 연습 보통도 잠시 뒤 새 판이 저절로 시작됩니다. 위의 승·무·패는 이번에 연달아 한 판들입니다.</dd>',
    '<dt>Next game</dt><dd>In 90-second mode the next game starts by itself 0.6 seconds after one ends. Practice normal also starts a new game by itself after a short pause. The W·D·L above count the games you’ve played in a row this time.</dd>',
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
    '<li>90초 최고 점수, 연습 난이도별 전적(몇 전 몇 승, 연승, 보통·전문가 따로)과 모드 설정은 <strong>이 브라우저에만</strong> 남고, <strong>내 전적</strong> 칸에서 볼 수 있습니다. <strong>명예의 전당</strong>에 이니셜을 남길 때만 이니셜·점수·날짜를 순위표 서버에 저장합니다.</li>',
    '<li>Your 90-second best, your practice record for each level (games, wins, streaks; normal and expert separately) and your mode setting are saved <strong>only in this browser</strong>, and you can see them under <strong>My record</strong>. Only when you leave your initials in the <strong>hall of fame</strong> are your initials, score and date stored on the ranking server.</li>',
  ],
  [
    '<li>방문 통계를 보려고 Google 애널리틱스 쿠키를 씁니다. 시작·끝냈다는 사실만 집계하며 <strong>수나 결과는 보내지 않습니다.</strong></li>',
    '<li>We use Google Analytics cookies to count visits. Only the fact that you started or finished a game is counted; <strong>your moves and results are not sent.</strong></li>',
  ],
]
