// 봄날 뱀 게임 영어 페이지 사전 (한국어 페이지: public/games/snake/index.html)
export const page = '/games/snake/'

export default [
  [
    '<meta name="description" content="사과를 먹을수록 길어지는 뱀 게임(스네이크). 동그라미·하트·별·도넛 등 10가지 모양 판, 5단계마다 가운데 구멍 함정, 20단계마다 빨라집니다. 날마다 모두 같은 \'오늘의 판\'과 명예의 전당. 설치·가입 없이 바로." />',
    '<meta name="description" content="A free snake game: the more apples you eat, the longer the snake grows. Ten board shapes including circle, heart, star and donut, a hole trap every 5 levels, and a speed-up every 20. A daily board that is the same for everyone, plus a Hall of Fame. No install, no sign-up." />',
  ],
  [
    '<meta property="og:description" content="사과를 먹을수록 길어지는 뱀. 하트·별·도넛 모양 판을 돌며 사과를 다 먹으면 다음 단계." />',
    '<meta property="og:description" content="The more apples you eat, the longer the snake grows. Clear every apple on heart, star and donut boards to reach the next level." />',
  ],
  [
    '<p class="lead intro"><strong>사과를 먹을수록 뱀이 길어집니다.</strong> 판 위 사과를 다 먹으면 다음 단계. 벽과 구멍, 내 몸에 부딪히지 마세요.</p>',
    '<p class="lead intro"><strong>Every apple makes the snake longer.</strong> Eat all the apples on the board to reach the next level. Don’t hit the wall, a hole or your own body.</p>',
  ],
  ['id="mode-expert" aria-pressed="false">전문가</button>', 'id="mode-expert" aria-pressed="false">Expert</button>'],
  ['id="mode-daily" aria-pressed="false">오늘의 판</button>', 'id="mode-daily" aria-pressed="false">Daily</button>'],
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
    '<dt>빨라지기</dt><dd>20단계가 한 바퀴입니다. <strong>21단계, 41단계… 한 바퀴를 돌 때마다 10%씩 빨라지고</strong> 모양이 처음부터 다시 나옵니다. 지금 빠르기는 판 위 \'속도\'에 나옵니다.</dd>',
    '<dt>Speeding up</dt><dd>Every 20 levels is one lap. <strong>At levels 21, 41 and so on, each new lap is 10% faster</strong>, and the shapes start over. Your current speed is shown as ‘Speed’ above the board.</dd>',
  ],
  [
    '<dt>기록</dt><dd><strong>통과한 단계가 많을수록 위</strong>, 같으면 <strong>걸린 시간이 짧은 쪽이 위</strong>입니다. 시간은 뱀이 움직인 동안만 잽니다(멈춤·단계 사이 쉬는 때는 빼고). 판 위 오른쪽에 흐르는 시간이 나옵니다.</dd>',
    '<dt>Records</dt><dd><strong>The more levels you clear, the higher you rank</strong>; on a tie, <strong>the shorter time wins</strong>. Only the time the snake is moving counts (pauses and breaks between levels are left out). The running time is shown at the top right of the board.</dd>',
  ],
  [
    '<dt>오늘의 판</dt><dd>날짜로 사과 자리가 정해져 <strong>오늘은 누구나 같은 판</strong>을 합니다. 빠르기는 보통과 같고, 명예의 전당도 그날 것만 따로 있습니다(사흘 뒤 지워짐). 몇 번이든 다시 할 수 있습니다.</dd>',
    '<dt>Daily board</dt><dd>The apple positions come from the date, so <strong>everyone plays the same board today</strong>. The speed is the same as normal mode, and the day has its own Hall of Fame (deleted after three days). You can replay it as many times as you like.</dd>',
  ],
  [
    '<dt>전문가 모드</dt><dd>처음부터 1.25배 빠르게, 한 바퀴마다 10%씩 더 빨라집니다. 최고 기록과 명예의 전당(전문가 리그)이 보통과 따로입니다.</dd>',
    '<dt>Expert mode</dt><dd>1.25× faster from the start, and another 10% faster every lap. Best records and the Hall of Fame (expert league) are kept separately from normal mode.</dd>',
  ],
  [
    '<dt>이어하기</dt><dd>끝난 뒤 \'이어하기\'를 누르면 마지막으로 간 단계부터 하트 3개로 다시 합니다. 중간부터 한 판이라 최고 기록과 명예의 전당에는 올라가지 않습니다(오늘의 판에는 없음).</dd>',
    '<dt>Continue</dt><dd>After a game ends, tap ‘Continue’ to play again from the furthest level you reached, with 3 hearts. Because it starts midway, it doesn’t count toward your best record or the Hall of Fame (not available on the daily board).</dd>',
  ],
  [
    '<dt>자판</dt><dd>방향키·W·A·S·D 움직이기 · 스페이스 출발·다시 · P 잠깐 멈춤 · M 소리</dd>',
    '<dt>Keyboard</dt><dd>Arrow keys or W·A·S·D move · Space starts and restarts · P pause · M sound</dd>',
  ],

  // 알려 드립니다
  [
    '<li>사과 자리는 판마다 <strong>이 브라우저에서 새로 정합니다.</strong> 같은 단계도 매번 다릅니다. 오늘의 판만 날짜로 정해서 모두 같습니다.</li>',
    '<li>Apple positions are <strong>picked fresh in this browser</strong> for every board, so the same level is different every time. Only the daily board uses the date, so it’s the same for everyone.</li>',
  ],
  [
    '<li>최고 기록·가장 멀리 간 단계(모드마다 따로)와 모드·소리 설정은 <strong>이 브라우저에만</strong> 남습니다. <strong>명예의 전당</strong>에 이니셜을 남길 때만 이니셜·기록·날짜를 순위표 서버에 저장합니다.</li>',
    '<li>Your best records, the furthest level you reached (per mode), and your mode and sound settings are saved <strong>only in this browser</strong>. Only when you leave your initials in the <strong>Hall of Fame</strong> are your initials, record and date stored on the ranking server.</li>',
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
