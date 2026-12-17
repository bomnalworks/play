// 봄날 뱀 게임 영어 페이지 사전 (한국어 페이지: public/games/snake/index.html)
export const page = '/games/snake/'

export default [
  [
    '<meta name="description" content="90초 뱀 게임(스네이크). 1단계부터 90초 동안 사과를 먹어 단계를 이어 가며 점수를 모으세요. 동그라미·하트·별·도넛 등 10가지 모양 판, 5단계마다 가운데 구멍 함정, 사과 자리는 모두 같습니다. 날마다 같은 \'오늘의 90초\'와 명예의 전당. 설치·가입 없이 바로." />',
    '<meta name="description" content="A 90-second snake game: from level 1, eat apples and chain levels together to rack up points for 90 seconds. Ten board shapes including circle, heart, star and donut, a hole trap every 5 levels, and the same apple positions for everyone. A daily 90 that is the same for everyone each day, plus a Hall of Fame. No install, no sign-up." />',
  ],
  [
    '<meta property="og:description" content="90초 동안 사과를 먹어 점수를 모으는 뱀. 하트·별·도넛 모양 판을 돌며 사과를 다 먹으면 다음 단계." />',
    '<meta property="og:description" content="Eat apples and rack up points for 90 seconds. Clear every apple on heart, star and donut boards to reach the next level." />',
  ],
  [
    '<p class="lead intro"><strong>90초 동안 사과를 먹을수록 뱀이 길어집니다.</strong> 판 위 사과를 다 먹으면 다음 단계로 이어지며 점수를 모읍니다. 벽과 구멍, 내 몸에 부딪히지 마세요.</p>',
    '<p class="lead intro"><strong>Every apple makes the snake longer, for 90 seconds.</strong> Eat all the apples on the board to chain into the next level and rack up points. Don’t hit the wall, a hole or your own body.</p>',
  ],
  ['id="mode-90" aria-pressed="true">90초</button>', 'id="mode-90" aria-pressed="true">90 sec</button>'],
  ['id="mode-daily" aria-pressed="false">오늘의 90초</button>', 'id="mode-daily" aria-pressed="false">Daily 90</button>'],
  ['id="mode-practice" aria-pressed="false">연습</button>', 'id="mode-practice" aria-pressed="false">Practice</button>'],
  [
    'aria-label="봄날 뱀 게임 화면. 방향키나 화면을 밀어서 뱀이 갈 쪽을 바꿉니다."',
    'aria-label="Bomnal Snake board. Use the arrow keys or swipe to change the snake’s direction."',
  ],
  ['aria-label="방향">', 'aria-label="Direction">'],
  ['aria-label="왼쪽">', 'aria-label="Left">'],
  ['aria-label="위">', 'aria-label="Up">'],
  ['aria-label="아래">', 'aria-label="Down">'],
  ['aria-label="오른쪽">', 'aria-label="Right">'],
  ['id="start">시작</button>', 'id="start">Start</button>'],
  ['id="resume" hidden>이어하기</button>', 'id="resume" hidden>Continue</button>'],

  // 놀이 방법
  [
    '<dt>움직이기</dt><dd>뱀은 쉬지 않고 앞으로 갑니다. <strong>방향키(또는 W·A·S·D)나 화면을 밀어서</strong> 갈 쪽을 바꿉니다. 폰에서는 판 아래 ◀▲▼▶ 단추로도 됩니다. 처음 방향을 넣으면 출발합니다.</dd>',
    '<dt>Moving</dt><dd>The snake never stops moving forward. <strong>Use the arrow keys (or W·A·S·D) or swipe the screen</strong> to change direction. On a phone you can also use the ◀▲▼▶ buttons below the board. The snake sets off when you give it its first direction.</dd>',
  ],
  [
    '<dt>사과</dt><dd>사과 하나에 한 칸씩 길어집니다. <strong>판 위 사과를 다 먹으면 다음 단계</strong>입니다. 1단계 5개에서 단계마다 1개씩 늘어 16단계부터는 20개입니다.</dd>',
    '<dt>Apples</dt><dd>Each apple makes the snake one cell longer. <strong>Eat every apple on the board to reach the next level.</strong> Level 1 has 5 apples, and each level adds one more, up to 20 from level 16.</dd>',
  ],
  [
    '<dt>판 모양</dt><dd>네모·동그라미·마름모·십자·육각형·하트·세모·도넛·별·팔각형, 10가지 모양이 차례로 나옵니다. 모양 밖은 벽입니다. 뱀은 단계마다 3칸에서 다시 시작합니다.</dd>',
    '<dt>Board shapes</dt><dd>Ten shapes come in turn: square, circle, diamond, cross, hexagon, heart, triangle, donut, star and octagon. Everything outside the shape is wall. The snake starts again at 3 cells every level.</dd>',
  ],
  [
    '<dt>구멍</dt><dd><strong>5·10·15·20단계</strong>처럼 5의 배수 단계에는 판 가운데에 구멍이 있습니다. 빠지면 하트를 잃습니다.</dd>',
    '<dt>Holes</dt><dd>On every 5th level, <strong>levels 5, 10, 15, 20</strong> and so on, there’s a hole in the middle of the board. Fall in and you lose a heart.</dd>',
  ],
  [
    '<dt>하트</dt><dd>하트는 3개. 벽·구멍·내 몸에 부딪히면 하나를 잃고 그 단계를 처음부터 합니다. 다 잃으면 끝.</dd>',
    '<dt>Hearts</dt><dd>You have 3 hearts. Hit the wall, a hole or your own body and you lose one and replay the level from the start. Lose them all and the game is over.</dd>',
  ],
  [
    '<dt>빨라지기</dt><dd>90초 모드는 <strong>단계마다 6%씩 빨라집니다</strong>(지금 빠르기는 판 위 오른쪽 \'속도\'에 나옵니다). 연습은 20단계가 한 바퀴라 <strong>21단계, 41단계… 한 바퀴를 돌 때마다 10%씩 빨라지고</strong> 모양이 처음부터 다시 나옵니다.</dd>',
    '<dt>Speeding up</dt><dd>In 90-second mode the snake gets <strong>6% faster every level</strong> (your current speed is shown as ‘Speed’ at the top right of the board). Practice runs in laps of 20 levels: <strong>at levels 21, 41 and so on, each new lap is 10% faster</strong>, and the shapes start over.</dd>',
  ],
  [
    '<dt>90초 모드</dt><dd>메인 모드입니다. <strong>1단계부터 전체 90초</strong> 안에 단계를 이어 갑니다. 출발하는 순간 시계가 돌고, 단계를 통과하면 잠깐 쉬고 <strong>저절로 다음 단계가 출발</strong>합니다(시계는 계속 갑니다). 부딪혀 하트를 잃으면 같은 단계를 처음부터 다시 하며, 그 단계에서 번 점수는 되돌아갑니다. 시간이 끝나면 <strong>부분 진행까지</strong> 점수로 셉니다. 사과 자리는 <strong>모두에게 같습니다</strong>. 다른 탭을 보는 동안은 시계가 멈춥니다. 여유모드에서는 시간이 35% 늘어나지만 글로벌 순위에는 오르지 않습니다.</dd>',
    '<dt>90-second mode</dt><dd>The main mode. Chain levels together for <strong>90 seconds in total, from level 1</strong>. The clock starts when you set off, and after clearing a level the next one <strong>starts by itself</strong> after a short pause (the clock keeps running). Crash and lose a heart and you replay the same level from the start, giving back the points earned on it. When time runs out, <strong>partial progress still counts</strong>. Apple positions are <strong>the same for everyone</strong>. The clock pauses while you’re on another tab. Relaxed mode gives 35% more time but doesn’t count for the global leaderboard.</dd>',
  ],
  [
    '<dt>점수</dt><dd>사과 <strong>10점</strong>, 짧은 시간에 연달아 먹으면 콤보로 <strong>5점씩 더</strong>(한 사과에 최대 25점까지) 붙습니다. 단계 통과 <strong>100×단계점</strong>, 끝날 때 남은 하트 <strong>하나에 50점</strong>을 더합니다.</dd>',
    '<dt>Scoring</dt><dd><strong>10 points</strong> per apple, plus a combo bonus of <strong>5 more points</strong> for each apple eaten in quick succession (up to 25 extra on one apple). Clearing a level scores <strong>100× the level number</strong>, and each heart left at the end adds <strong>50 points</strong>.</dd>',
  ],
  [
    '<dt>오늘의 90초</dt><dd>날짜로 사과 자리가 정해져 <strong>오늘은 누구나 같은 판</strong>을 90초 동안 합니다. 명예의 전당도 그날 것만 따로 있습니다(사흘 뒤 지워짐). 몇 번이든 다시 할 수 있습니다.</dd>',
    '<dt>Daily 90</dt><dd>The apple positions come from the date, so <strong>everyone plays the same board today</strong> for 90 seconds. The day has its own Hall of Fame (deleted after three days). You can replay it as many times as you like.</dd>',
  ],
  [
    '<dt>연습 모드</dt><dd>기존 보통 모드입니다. 시간 제한 없이 단계를 이어 가고, 사과 자리는 판마다 새로 정해집니다. 연습 기록은 순위에 오르지 않습니다.</dd>',
    '<dt>Practice mode</dt><dd>The old normal mode. No time limit, and apple positions are picked fresh for every board. Practice scores don’t count for the leaderboard.</dd>',
  ],
  [
    '<dt>명예의 전당</dt><dd><strong>90초 리그와 오늘의 90초</strong>가 따로입니다. 점수가 높을수록 위이고, 순위에 들면 이니셜을 남길 수 있습니다. <strong>연습 모드는 순위에서 빠지고</strong>, 여유모드 기록도 글로벌 순위에 오르지 않습니다.</dd>',
    '<dt>Hall of Fame</dt><dd>The <strong>90-second league and the Daily 90</strong> are kept separately: the higher your score, the higher you rank, and making the board lets you leave your initials. <strong>Practice mode is excluded</strong>, and relaxed-mode scores don’t reach the global leaderboard either.</dd>',
  ],
  [
    '<dt>이어하기</dt><dd>연습에서 끝난 뒤 \'이어하기\'를 누르면 마지막으로 간 단계부터 하트 3개로 다시 합니다. 중간부터 한 판이라 최고 기록에는 올라가지 않습니다.</dd>',
    '<dt>Continue</dt><dd>In practice, after a game ends, tap ‘Continue’ to play again from the furthest level you reached, with 3 hearts. Because it starts midway, it doesn’t count toward your best record.</dd>',
  ],
  [
    '<dt>자판</dt><dd>방향키·W·A·S·D 움직이기 · 스페이스 출발·다시 · P 잠깐 멈춤 · M 소리</dd>',
    '<dt>Keyboard</dt><dd>Arrow keys or W·A·S·D move · Space starts and restarts · P pause · M sound</dd>',
  ],

  // 알려 드립니다
  [
    '<li>90초 모드 사과 자리는 정해져 있어 <strong>모두에게 같습니다.</strong> 오늘의 90초는 날짜로 정해서 그날만 같고, 연습은 판마다 이 브라우저에서 새로 정합니다.</li>',
    '<li>In 90-second mode the apple positions are fixed, so they’re <strong>the same for everyone</strong>. The Daily 90 uses the date, so it’s the same for that day only, and practice picks them fresh in this browser for every board.</li>',
  ],
  [
    '<li>최고 점수(90초·오늘의 90초·연습 따로)·연습에서 가장 멀리 간 단계와 모드·소리 설정은 <strong>이 브라우저에만</strong> 남습니다. <strong>명예의 전당</strong>에 이니셜을 남길 때만 이니셜·점수·날짜를 순위표 서버에 저장합니다.</li>',
    '<li>Your best scores (kept separately for 90-second, Daily 90 and practice), the furthest practice level you reached, and your mode and sound settings are saved <strong>only in this browser</strong>. Only when you leave your initials in the <strong>Hall of Fame</strong> are your initials, score and date stored on the ranking server.</li>',
  ],
  [
    '<li>끝나면 \'기록 공유\'로 점수 이미지를 만들어 인스타그램·틱톡·스레드 등에 올릴 수 있습니다. 이미지는 이 브라우저에서 만들고, 봄날웍스 서버로 보내지 않습니다.</li>',
    '<li>When a game ends, tap ‘Share result’ to make a score image for Instagram, TikTok, Threads and so on. The image is made in this browser and isn’t sent to Bomnal Works’ servers.</li>',
  ],
  [
    '<li>방문 통계를 보려고 Google 애널리틱스 쿠키를 씁니다. 시작·끝났다는 사실(모드 구분)만 집계하며 <strong>기록이나 조작은 보내지 않습니다.</strong></li>',
    '<li>We use Google Analytics cookies to count visits. Only the fact that a game started or ended (and in which mode) is counted; <strong>your records and moves are not sent.</strong></li>',
  ],
]
