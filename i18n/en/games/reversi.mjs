// 봄날 리버시 영어 페이지 사전 (한국어 페이지: public/games/reversi/index.html)
export const page = '/games/reversi/'

export default [
  [
    '<meta name="description" content="90초 리버시. 90초 안에 초급·중급·고급 컴퓨터와 한 판을 두고 점수를 모으세요. 시간이 다 되면 돌 수로 판정합니다. 명예의 전당과 연습 모드." />',
    '<meta name="description" content="90-second Reversi: play one game against the computer on easy, medium or hard inside 90 seconds and score points. When time runs out, the disc count decides. Hall of fame and practice mode." />',
  ],
  ['<meta property="og:description" content="90초 안에 흑백 돌 뒤집기 한 판. 이기면 최대 1,200점, 내 돌과 남은 시간도 점수가 됩니다." />', '<meta property="og:description" content="One game of disc-flipping in 90 seconds. Win for up to 1,200 points; your discs and leftover time count too." />'],
  [
    '<p class="lead intro"><strong>90초 안에 한 판을 둡니다.</strong> 상대 돌을 내 돌 사이에 끼우면 내 색으로 뒤집히고, 시간이 다 되면 그때 <strong>돌이 더 많은 쪽</strong>이 이깁니다.</p>',
    '<p class="lead intro"><strong>One game inside 90 seconds.</strong> Trap your opponent’s discs between yours and they flip to your color. When time runs out, <strong>whoever has more discs</strong> wins.</p>',
  ],
  ['aria-label="난이도 고르기"', 'aria-label="Choose a level"'],
  ['aria-label="내 돌 고르기"', 'aria-label="Choose your color"'],
  ['id="new">새 판</button>', 'id="new">New game</button>'],
  ['id="mode-90" aria-pressed="true">90초</button>', 'id="mode-90" aria-pressed="true">90 sec</button>'],
  ['id="mode-practice" aria-pressed="false">연습</button>', 'id="mode-practice" aria-pressed="false">Practice</button>'],
  ['id="mode-expert" aria-pressed="false" hidden>전문가 ⏱</button>', 'id="mode-expert" aria-pressed="false" hidden>Expert ⏱</button>'],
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
  [
    '<dt>내 돌</dt><dd>흑이 먼저 둡니다. 90초 모드에서는 나는 흑으로 고정되고, 연습에서는 백을 골라 컴퓨터가 먼저 두게 할 수 있습니다.</dd>',
    '<dt>Your color</dt><dd>Black moves first. In 90-second mode you are always Black; in practice you can pick White and let the computer go first.</dd>',
  ],
  [
    '<dt>요령</dt><dd>네 귀퉁이는 한 번 잡으면 다시 뒤집히지 않습니다. 귀퉁이 바로 옆자리는 상대에게 귀를 내주기 쉽습니다.</dd>',
    '<dt>Tips</dt><dd>Once you take a corner, it can never be flipped back. The squares right next to a corner tend to hand that corner to your opponent.</dd>',
  ],
  [
    '<dt>90초 모드</dt><dd>메인 모드입니다. 둘 곳을 누르면 <strong>90초 시계</strong>가 돌고 그 자리에 첫 돌이 놓입니다. 판이 먼저 끝나면 그 결과로, <strong>시간이 다 되면 그 시점 돌 수로 판정</strong>합니다(자동 패배가 아닙니다). 컴퓨터도 빨리 둡니다. 다른 탭을 보는 동안은 시계가 멈춥니다. 여유모드에서는 시간이 35% 늘어나지만 글로벌 순위에는 오르지 않습니다. 되돌리기는 없습니다.</dd>',
    '<dt>90-second mode</dt><dd>The main mode. Tap a square and the <strong>90-second clock</strong> starts as your first disc lands. If the game ends early, that result stands; <strong>when time runs out, the disc count at that moment decides</strong> (it is not an automatic loss). The computer also plays fast. The clock pauses while you’re on another tab. Relaxed mode gives 35% more time but stays off the global ranking. There’s no undo.</dd>',
  ],
  [
    '<dt>점수</dt><dd>이기면 초급 <strong>600점</strong>·중급 <strong>900점</strong>·고급 <strong>1,200점</strong>, 비기면 그 절반, 지면 0점입니다. 여기에 <strong>내 돌 1개당 10점</strong>을 더하고, 이기거나 비긴 채 일찍 끝나면 <strong>남은 초당 3점</strong>이 붙습니다. 막대 오른쪽 숫자는 지금 이대로 끝나면 받을 점수입니다.</dd>',
    '<dt>Scoring</dt><dd>A win is worth <strong>600 points</strong> on Easy, <strong>900</strong> on Medium and <strong>1,200</strong> on Hard; a draw is half that, a loss is 0. Add <strong>10 points per disc</strong> you hold, plus <strong>3 points per second left</strong> if you finish early with a win or draw. The number at the right of the bar is what you would score if the game ended right now.</dd>',
  ],
  [
    '<dt>연습 모드</dt><dd>기존 보통 모드입니다. 시간 제한 없이 한 판씩 두고, 연습 기록은 순위에 오르지 않습니다. 내 돌(흑·백)도 연습에서만 고를 수 있습니다.</dd>',
    '<dt>Practice mode</dt><dd>The old normal mode: one game at a time with no time limit, and practice results stay off the ranking. Choosing your color (Black or White) is practice-only too.</dd>',
  ],
  [
    '<dt>명예의 전당</dt><dd><strong>90초 리그</strong> 점수가 높을수록 위이고, 순위에 들면 이니셜을 남길 수 있습니다. <strong>연습 모드는 순위에서 빠지고</strong>, 여유모드 기록도 글로벌 순위에 오르지 않습니다.</dd>',
    '<dt>Hall of fame</dt><dd>Higher <strong>90-second league</strong> scores rank higher, and if you place you can leave your initials. <strong>Practice mode is excluded</strong>, and relaxed-mode results don’t reach the global ranking either.</dd>',
  ],
  [
    '<dt>되돌리기</dt><dd>연습 보통에서만 됩니다. 내가 마지막으로 둔 수 직전으로 돌아가고, 몇 번이고 됩니다.</dd>',
    '<dt>Undo</dt><dd>Practice normal only. Goes back to just before your last move, as often as you like.</dd>',
  ],
  [
    '<dt>전문가 (연습)</dt><dd>연습에서 켜는 전문가입니다. 내 차례마다 <strong>한 수 15초</strong> 안에 둬야 합니다. 시간이 다 되면 돌 수와 상관없이 그 판은 집니다. 그 난이도에서 전문가로 이길수록 2%씩 줄어(10연승 12.3초) 4초까지 짧아지고, 지거나 비기면 다시 15초. 컴퓨터가 두는 동안과 둘 곳이 없어 넘기는 차례에는 시계가 서 있고, 다른 탭을 보는 동안은 멈춥니다. 되돌리기는 없습니다. 전적은 연습 보통과 따로 셉니다.</dd>',
    '<dt>Expert (practice)</dt><dd>An expert toggle inside practice. On each turn you have <strong>15 seconds per move</strong>. If time runs out, you lose that game no matter how many discs you have. Each expert win in a row at that level cuts the time by 2% (12.3 seconds after 10 straight wins), down to 4 seconds; a loss or draw resets it to 15. The clock stops while the computer moves or when your turn is passed, and pauses while you’re on another tab. There’s no undo. Expert results are kept separately from practice normal.</dd>',
  ],
  [
    '<dt>기록 공유</dt><dd>90초가 끝나거나 연습 판이 끝나면 판 위 \'기록 공유\'를 눌러 결과를 이미지로 인스타그램·틱톡·스레드 등에 올릴 수 있습니다. 이미지는 이 브라우저에서 만듭니다.</dd>',
    '<dt>Share result</dt><dd>When the 90 seconds or a practice game ends, tap ‘Share result’ on the board to post your result as an image to Instagram, TikTok, Threads and more. The image is made in this browser.</dd>',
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
