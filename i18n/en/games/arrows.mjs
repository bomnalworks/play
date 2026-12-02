// 봄날 화살 퍼즐 영어 페이지 사전 (한국어 페이지: public/games/arrows/index.html)
export const page = '/games/arrows/'

export default [
  [
    '<meta name="description" content="엉킨 화살을 하나씩 빼내는 퍼즐. 앞이 비어 있는 화살을 눌러 판 밖으로 날려 보내세요. 막힌 화살을 누르면 하트를 잃습니다. 단계마다 판이 커집니다." />',
    '<meta name="description" content="A free puzzle where you pull tangled arrows out one by one. Tap an arrow with a clear path to send it flying off the board. Tap a blocked one and you lose a heart. The board grows every level." />',
  ],
  [
    '<meta property="og:description" content="엉킨 화살을 순서대로 빼내는 퍼즐. 막힌 화살을 누르면 하트가 줄어듭니다." />',
    '<meta property="og:description" content="Pull the tangled arrows out in the right order. Tap a blocked one and you lose a heart." />',
  ],
  [
    '<p class="lead intro">화살을 <strong>누르면 머리 쪽으로 날아갑니다.</strong> 앞이 비어 있는 화살부터 하나씩 빼서 판을 비우세요. 막힌 화살을 누르면 하트를 하나 잃습니다.</p>',
    '<p class="lead intro"><strong>Tap an arrow and it flies toward its head.</strong> Start with arrows that have a clear path and empty the board one by one. Tap a blocked arrow and you lose a heart.</p>',
  ],
  ['id="level">1단계</span>', 'id="level">Lv 1</span>'],
  ['aria-label="하트 3개">', 'aria-label="3 hearts">'],
  ['id="hint">힌트 1</button>', 'id="hint">Hint 1</button>'],
  ['id="again">다시</button>', 'id="again">Retry</button>'],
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
    '<dt>통과</dt><dd>화살을 다 빼면 다음 단계로. 5×7 판에서 시작해 단계가 오를수록 판이 커지고(21단계부터 15×20) 화살이 길게 엉킵니다. 같은 단계는 누구에게나 같은 판입니다.</dd>',
    '<dt>Clearing a level</dt><dd>Pull out every arrow to move on. It starts on a 5×7 board; as you climb, the board grows (15×20 from level 21) and the arrows get longer and more tangled. A level is the same board for everyone.</dd>',
  ],
  [
    '<dt>모양 판</dt><dd>6단계부터 짝수 단계는 <strong>하트·트리·별·도넛·집·달·다이아</strong> 모양 안에만 화살이 있습니다. 모양 밖 빈칸은 화살이 그냥 지나가니, 구멍 너머까지 끝까지 봐야 합니다.</dd>',
    '<dt>Shape boards</dt><dd>From level 6, even levels put the arrows only inside a <strong>heart, tree, star, donut, house, moon or diamond</strong>. Arrows pass straight over the empty cells outside the shape, so look all the way across any gaps.</dd>',
  ],
  [
    '<dt>시간</dt><dd><strong>21단계부터는 시간 제한</strong>이 붙습니다. 화살 하나에 2초에서 시작해 한 단계마다 3%씩 줄어듭니다(44단계쯤 1초, 가장 짧게는 0.5초). <strong>화살을 하나 뺄 때마다 그 10%를 더 받습니다</strong>(1초면 +0.1초). \'눌러서 시작\'을 누른 때부터 재고, 시간이 다 되면 그 단계를 처음부터 합니다.</dd>',
    '<dt>Time</dt><dd><strong>From level 21 there’s a time limit.</strong> You start with 2 seconds per arrow, and that drops 3% every level (about 1 second by level 44, never below 0.5 seconds). <strong>Each arrow you pull out adds 10% of that back</strong> (+0.1s when it’s 1 second). The clock starts when you tap ‘Tap to start’; if time runs out, you replay the level from the start.</dd>',
  ],
  [
    '<dt>더 높은 단계</dt><dd>25단계부터 화살 색이 4가지, 35단계부터 2가지, 50단계부터 한 색이 됩니다. 30단계부터 하트 2개, 60단계부터 1개, 40단계부터 힌트가 없습니다.</dd>',
    '<dt>Higher levels</dt><dd>Arrows come in 4 colors from level 25, 2 from level 35, and just one from level 50. You get 2 hearts from level 30 and 1 from level 60, and no hints from level 40.</dd>',
  ],
  [
    '<dt>크게 보기</dt><dd>판이 크면 <strong>두 손가락으로 벌려 키우고</strong> 오므려 줄입니다. 키운 동안에는 한 손가락으로 끌어 판을 옮기고, 오른쪽 위 \'전체 보기\'로 돌아옵니다. PC는 Ctrl+휠(터치패드는 두 손가락 벌리기), 확대한 동안 휠로 옮기기.</dd>',
    '<dt>Zooming</dt><dd>On a big board, <strong>spread two fingers to zoom in</strong> and pinch to zoom out. While zoomed, drag with one finger to move around, and tap ‘Show all’ at the top right to go back. On a computer: Ctrl + mouse wheel (or spread two fingers on a touchpad), and scroll to move while zoomed.</dd>',
  ],
  [
    '<dt>전문가</dt><dd><strong>1단계부터 시간 제한</strong>이 붙습니다. 화살 하나에 2초에서 시작해 한 단계마다 3%씩 줄어듭니다(24단계쯤 1초). 화살을 빼면 더 받는 시간은 보통과 같습니다. 보통과 전문가는 단계를 따로 셉니다.</dd>',
    '<dt>Expert</dt><dd><strong>A time limit from level 1.</strong> You start with 2 seconds per arrow, and that drops 3% every level (about 1 second by level 24). The time you earn back per arrow works the same as in normal mode. Normal and expert levels are counted separately.</dd>',
  ],
  [
    '<dt>힌트</dt><dd>단계마다 한 번. 지금 뺄 수 있는 화살 하나가 깜빡입니다. 빼면 다른 화살이 가장 많이 풀리는 것을 골라 줍니다.</dd>',
    '<dt>Hint</dt><dd>Once per level. One arrow you can pull out right now blinks; it picks the one that frees up the most other arrows.</dd>',
  ],
  [
    '<dt>요령</dt><dd>판 가장자리에서 바깥을 보는 화살부터 찾아보세요. 하나를 빼면 그 뒤에 막혀 있던 화살이 풀립니다. 누르기 전에 머리 앞 줄을 끝까지 훑어보면 하트를 아낍니다.</dd>',
    '<dt>Tips</dt><dd>Look first for arrows at the edge of the board that point outward. Pulling one out frees the arrows that were stuck behind it. Scan the line ahead of the head all the way before you tap and you’ll save hearts.</dd>',
  ],
  [
    '<dt>명예의 전당</dt><dd><strong>보통 리그와 전문가 리그</strong>가 따로입니다. 1단계부터 이어서 <strong>통과한 단계가 많을수록 위</strong>, 같으면 <strong>걸린 시간이 짧은 사람이 위</strong>입니다. 걸린 시간에는 실패하고 다시 한 시간도 들어가고, 다른 탭을 보던 시간은 빠집니다. 처음 순위에 들 때 이니셜을 한 번 남기면, 그 뒤로는 단계를 깰 때마다 같은 이니셜 기록이 저절로 바뀝니다. 링크로 건너뛴 단계나 이 기능 전부터 하던 단계는 세지 않으니, 순위에 오르려면 1단계부터 다시 시작하세요.</dd>',
    '<dt>Hall of Fame</dt><dd><strong>Normal and expert leagues</strong> are ranked separately. <strong>The more levels you clear in a row from level 1, the higher you rank</strong>; on a tie, <strong>the shorter time wins</strong>. Time includes retries after a failed attempt, and time spent on other tabs isn’t counted. Leave your initials once when you first make the board, and after that your entry updates on its own each time you clear a level. Levels skipped through a link, or played before this feature existed, don’t count, so start again from level 1 to get ranked.</dd>',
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
    '<li>지금 단계·하던 판·최고 기록·순위용 기록(단계와 걸린 시간)은 <strong>이 브라우저에만</strong> 남습니다. <strong>명예의 전당</strong>에 이니셜을 남길 때만 이니셜·기록·날짜를 순위표 서버에 저장합니다. 다시 오면 지난번 단계부터 이어서 할지, 1단계부터 다시 할지 묻습니다(1단계부터 다시 해도 최고 기록은 남습니다). 시간 제한이 있는 판(전문가, 21단계부터)은 단계만 남고, 하던 판은 처음부터 다시 합니다.</li>',
    '<li>Your level, board in progress, best record and ranking record (levels and time taken) are saved <strong>only in this browser</strong>. Only when you leave your initials in the <strong>Hall of Fame</strong> are your initials, record and date stored on the ranking server. When you come back, you’re asked whether to continue or start over from level 1 (your best record stays either way). On timed boards (expert mode, and from level 21) only the level is saved, and the board starts over.</li>',
  ],
  [
    '<li>단계를 통과하고 \'기록 공유\'를 누르면 기록 이미지를 <strong>이 브라우저에서 만들어</strong> 고르신 앱(인스타그램·틱톡·스레드 등)으로 바로 보냅니다. 봄날웍스 서버로는 보내지 않습니다.</li>',
    '<li>When you clear a level and tap ‘Share result’, the image is <strong>made in this browser</strong> and goes straight to the app you pick (Instagram, TikTok, Threads and so on). Nothing is sent to Bomnal Works’ servers.</li>',
  ],
  [
    '<li>방문 통계를 보려고 Google 애널리틱스 쿠키를 씁니다. 시작·통과·끝났다는 사실(보통·전문가 구분)만 집계하며 <strong>단계나 조작은 보내지 않습니다.</strong></li>',
    '<li>We use Google Analytics cookies to count visits. Only the fact that a game started, was cleared or ended (normal or expert) is counted; <strong>your level and moves are not sent.</strong></li>',
  ],
]
