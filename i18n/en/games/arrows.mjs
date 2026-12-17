// 봄날 화살 퍼즐 영어 페이지 사전 (한국어 페이지: public/games/arrows/index.html)
export const page = '/games/arrows/'

export default [
  [
    '<meta name="description" content="90초 동안 엉킨 화살을 하나씩 빼내는 퍼즐. 1단계부터 단계를 이어 풀며 점수를 모읍니다. 막힌 화살을 누르면 하트를 잃습니다." />',
    '<meta name="description" content="A free 90-second puzzle where you pull tangled arrows out one by one. Clear levels from level 1 and score points. Tap a blocked arrow and you lose a heart." />',
  ],
  [
    '<meta property="og:description" content="90초 동안 엉킨 화살을 순서대로 빼 점수를 모으는 퍼즐. 막힌 화살을 누르면 하트가 줄어듭니다." />',
    '<meta property="og:description" content="Pull the tangled arrows out in the right order for 90 seconds and score points. Tap a blocked one and you lose a heart." />',
  ],
  [
    '<p class="lead intro"><strong>90초 동안 화살을 누르면 머리 쪽으로 날아갑니다.</strong> 1단계부터 단계를 이어 풀며 점수를 모읍니다. 막힌 화살을 누르면 하트를 하나 잃습니다.</p>',
    '<p class="lead intro"><strong>For 90 seconds, tap an arrow and it flies toward its head.</strong> Clear levels from level 1 and score points. Tap a blocked arrow and you lose a heart.</p>',
  ],
  ['id="level">1단계</span>', 'id="level">Lv 1</span>'],
  ['aria-label="하트 3개">', 'aria-label="3 hearts">'],
  ['id="hint">힌트 1</button>', 'id="hint">Hint 1</button>'],
  ['id="again">다시</button>', 'id="again">Retry</button>'],
  ['id="mode-90" aria-pressed="true">90초</button>', 'id="mode-90" aria-pressed="true">90 sec</button>'],
  ['id="mode-practice" aria-pressed="false">연습</button>', 'id="mode-practice" aria-pressed="false">Practice</button>'],
  [
    'aria-label="봄날 화살 퍼즐 게임 화면. 화살을 누르면 머리 쪽으로 빠집니다. 두 손가락으로 벌리면 판이 커집니다. 자판으로는 방향키 화살 고르기, 엔터 빼기, H 힌트, 더하기·빼기 확대."',
    'aria-label="Bomnal Arrow Puzzle board. Tap an arrow and it slides out toward its head. Spread two fingers to zoom in. On a keyboard: arrow keys choose an arrow, Enter pulls it out, H gives a hint, plus and minus zoom."',
  ],
  ['id="ask-title">지난번 2단계까지 했어요</p>', 'id="ask-title">Last time you reached level 2</p>'],
  ['id="ask-continue">이어서</button>', 'id="ask-continue">Continue</button>'],
  ['id="ask-restart">1단계부터 다시</button>', 'id="ask-restart">Start over from level 1</button>'],

  // 놀이 방법
  [
    '<dt>빼기</dt><dd>화살을 <strong>누르면 머리(세모)가 가리키는 쪽으로</strong> 몸통째 미끄러져 판 밖으로 나갑니다. 꺾인 화살도 머리를 따라 줄줄이 빠집니다.</dd>',
    '<dt>Pulling out</dt><dd><strong>Tap an arrow and it slides the way its head (the triangle) points</strong>, body and all, right off the board. Bent arrows follow their head out, segment by segment.</dd>',
  ],
  [
    '<dt>막힘</dt><dd>머리 앞으로 판 끝까지 곧게 봤을 때 <strong>다른 화살이 하나라도 있으면</strong> 부딪혀 돌아오고 하트를 하나 잃습니다. 하트 세 개를 다 잃으면 그 단계를 처음부터 합니다.</dd>',
    '<dt>Blocked</dt><dd>Look straight ahead from the head to the edge of the board. If <strong>any other arrow is in the way</strong>, the arrow bumps into it, comes back, and you lose a heart. Lose all three hearts and you replay the level from the start.</dd>',
  ],
  [
    '<dt>통과</dt><dd>화살을 다 빼면 다음 단계로. 90초 모드는 5×7 판에서 시작해 판이 커지되 너비는 11칸에서 멈추고, 화살 수는 단계마다 늘되 40개를 넘지 않습니다. 연습은 21단계부터 15×20 판까지 커집니다. 같은 단계는 누구에게나 같은 판입니다.</dd>',
    '<dt>Clearing a level</dt><dd>Pull out every arrow to move on. In 90-second mode the board starts at 5×7 and grows up to 11 columns wide, and the arrow count rises each level but never passes 40. Practice boards grow to 15×20 from level 21. A level is the same board for everyone.</dd>',
  ],
  [
    '<dt>모양 판</dt><dd>6단계부터 짝수 단계는 <strong>하트·트리·별·도넛·집·달·다이아</strong> 모양 안에만 화살이 있습니다. 모양 밖 빈칸은 화살이 그냥 지나가니, 구멍 너머까지 끝까지 봐야 합니다.</dd>',
    '<dt>Shape boards</dt><dd>From level 6, even levels put the arrows only inside a <strong>heart, tree, star, donut, house, moon or diamond</strong>. Arrows pass straight over the empty cells outside the shape, so look all the way across any gaps.</dd>',
  ],
  [
    '<dt>연습 시간</dt><dd>연습은 <strong>21단계부터 시간 제한</strong>이 붙습니다. 화살 하나에 2초에서 시작해 한 단계마다 3%씩 줄어듭니다(44단계쯤 1초, 가장 짧게는 0.5초). <strong>화살을 하나 뺄 때마다 그 10%를 더 받습니다</strong>(1초면 +0.1초). \'눌러서 시작\'을 누른 때부터 재고, 시간이 다 되면 그 단계를 처음부터 합니다.</dd>',
    '<dt>Practice time</dt><dd>Practice has a <strong>time limit from level 21</strong>. You start with 2 seconds per arrow, and that drops 3% every level (about 1 second by level 44, never below 0.5 seconds). <strong>Each arrow you pull out adds 10% of that back</strong> (+0.1s when it’s 1 second). The clock starts when you tap ‘Tap to start’; if time runs out, you replay the level from the start.</dd>',
  ],
  [
    '<dt>더 높은 연습 단계</dt><dd>연습은 25단계부터 화살 색이 4가지, 35단계부터 2가지, 50단계부터 한 색이 됩니다. 30단계부터 하트 2개, 60단계부터 1개, 40단계부터 힌트가 없습니다. 90초 모드는 하트 3개·힌트 1번·색 5가지로 고정입니다.</dd>',
    '<dt>Higher practice levels</dt><dd>In practice, arrows come in 4 colors from level 25, 2 from level 35, and just one from level 50. You get 2 hearts from level 30 and 1 from level 60, and no hints from level 40. In 90-second mode you always have 3 hearts, 1 hint and 5 colors.</dd>',
  ],
  [
    '<dt>크게 보기</dt><dd>판이 크면 <strong>두 손가락으로 벌려 키우고</strong> 오므려 줄입니다. 키운 동안에는 한 손가락으로 끌어 판을 옮기고, 오른쪽 위 \'전체 보기\'로 돌아옵니다. PC는 Ctrl+휠(터치패드는 두 손가락 벌리기), 확대한 동안 휠로 옮기기.</dd>',
    '<dt>Zooming</dt><dd>On a big board, <strong>spread two fingers to zoom in</strong> and pinch to zoom out. While zoomed, drag with one finger to move around, and tap ‘Show all’ at the top right to go back. On a computer: Ctrl + mouse wheel (or spread two fingers on a touchpad), and scroll to move while zoomed.</dd>',
  ],
  [
    '<dt>90초 모드</dt><dd>메인 모드입니다. <strong>1단계부터 전체 90초</strong> 안에 단계를 이어 풉니다. 통과하면 <strong>대기 없이 바로 다음 판</strong>으로 갑니다. 점수는 화살 +10점, 단계 통과 100×단계점, 실수·힌트 없이 통과하면 완벽 +100점, 실수 −30점, 힌트 −50점입니다. 시간이 끝나면 <strong>부분 진행까지</strong> 점수로 셉니다. 하트를 다 쓰면 같은 판을 처음부터 다시 하며 시계는 계속 갑니다. \'눌러서 시작\'부터 재고, 다른 탭을 보는 동안은 멈춥니다. 여유모드에서는 시간이 35% 늘어나지만 글로벌 순위에는 오르지 않습니다.</dd>',
    '<dt>90-second mode</dt><dd>The main mode. Clear levels from <strong>level 1 within one 90-second clock</strong>. Clearing a level moves you <strong>straight to the next board</strong>. Scoring: +10 per arrow, 100×level for clearing, +100 perfect bonus with no mistakes or hints, −30 per mistake and −50 per hint. When time ends, <strong>partial progress counts</strong>. If you run out of hearts, the same board restarts while the clock keeps running. The clock starts when you tap to start and pauses on another tab. Relaxed mode gives 35% more time but is not ranked globally.</dd>',
  ],
  [
    '<dt>연습 모드</dt><dd>기존 보통 모드입니다. 단계를 이어 가며, 다시 오면 지난번 단계부터 이어서 할지 묻습니다. 연습 기록은 순위에 오르지 않습니다.</dd>',
    '<dt>Practice mode</dt><dd>The former normal mode. Play through levels in order; when you return, you can continue from your last level. Practice records are not ranked.</dd>',
  ],
  [
    '<dt>힌트</dt><dd>단계마다 한 번. 지금 뺄 수 있는 화살 하나가 깜빡입니다. 빼면 다른 화살이 가장 많이 풀리는 것을 골라 줍니다. 90초 모드에서는 힌트를 쓰면 50점이 깎입니다.</dd>',
    '<dt>Hint</dt><dd>Once per level. One arrow you can pull out right now blinks; it picks the one that frees up the most other arrows. In 90-second mode, using a hint costs 50 points.</dd>',
  ],
  [
    '<dt>요령</dt><dd>판 가장자리에서 바깥을 보는 화살부터 찾아보세요. 하나를 빼면 그 뒤에 막혀 있던 화살이 풀립니다. 누르기 전에 머리 앞 줄을 끝까지 훑어보면 하트를 아낍니다.</dd>',
    '<dt>Tips</dt><dd>Look first for arrows at the edge of the board that point outward. Pulling one out frees the arrows that were stuck behind it. Scan the line ahead of the head all the way before you tap and you’ll save hearts.</dd>',
  ],
  [
    '<dt>명예의 전당</dt><dd><strong>90초 리그</strong> 하나입니다. 90초 점수가 높을수록 위입니다. 순위에 들면 이니셜을 남길 수 있습니다. <strong>연습 모드는 순위에서 빠지고</strong>, 여유모드 기록도 글로벌 순위에 오르지 않습니다.</dd>',
    '<dt>Hall of fame</dt><dd>There is one <strong>90-second league</strong>. Higher scores rank higher, and you can leave initials if you place. <strong>Practice mode is not ranked</strong>, and relaxed-mode records do not enter the global ranking.</dd>',
  ],
  [
    '<dt>자판</dt><dd>방향키 화살 고르기 · 엔터(스페이스) 빼기 · H 힌트 · + − 확대·축소 · 0 전체 보기 · M 소리</dd>',
    '<dt>Keyboard</dt><dd>Arrow keys choose an arrow · Enter (Space) pulls it out · H hint · + − zoom in and out · 0 show all · M sound</dd>',
  ],

  // 알려 드립니다
  [
    '<li>판은 단계 번호로 <strong>이 브라우저에서 만듭니다.</strong> 판을 받아 오지 않습니다.</li>',
    '<li>Boards are <strong>generated in this browser</strong> from the level number. Nothing is downloaded.</li>',
  ],
  [
    '<li>연습 단계·하던 판·최고 기록·90초 최고 점수·모드 설정은 <strong>이 브라우저에만</strong> 남습니다. <strong>명예의 전당</strong>에 이니셜을 남길 때만 이니셜·점수·날짜를 순위표 서버에 저장합니다. 연습으로 다시 오면 지난번 단계부터 이어서 할지, 1단계부터 다시 할지 묻습니다(1단계부터 다시 해도 최고 기록은 남습니다). 시간 제한이 있는 연습 판(21단계부터)은 단계만 남고, 하던 판은 처음부터 다시 합니다.</li>',
    '<li>Your practice level, board in progress, best record, best 90-second score and mode setting are saved <strong>only in this browser</strong>. Only when you leave initials in the <strong>hall of fame</strong> are your initials, score and date saved on the ranking server. When you return to practice, you’re asked whether to continue or start over from level 1 (your best record stays either way). On timed practice boards (from level 21) only the level is saved, and the board starts over.</li>',
  ],
  [
    '<li>연습에서 단계를 통과하고 \'기록 공유\'를 누르면 기록 이미지를 <strong>이 브라우저에서 만들어</strong> 고르신 앱(인스타그램·틱톡·스레드 등)으로 바로 보냅니다. 봄날웍스 서버로는 보내지 않습니다.</li>',
    '<li>When you clear a practice level and tap ‘Share result’, the image is <strong>made in this browser</strong> and goes straight to the app you pick (Instagram, TikTok, Threads and so on). Nothing is sent to Bomnal Works’ servers.</li>',
  ],
  [
    '<li>방문 통계를 보려고 Google 애널리틱스 쿠키를 씁니다. 시작·통과·끝났다는 사실만 집계하며 <strong>단계나 조작은 보내지 않습니다.</strong></li>',
    '<li>We use Google Analytics cookies to count visits. Only the fact that a game started, was cleared or ended is counted; <strong>your level and moves are not sent.</strong></li>',
  ],
]
