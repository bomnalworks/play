// 봄날 스도쿠 영어 페이지 사전 (한국어 페이지: public/games/sudoku/index.html)
export const page = '/games/sudoku/'

export default [
  [
    '<meta name="description" content="1~10레벨 스도쿠. 칸을 고르면 넣을 수 있는 숫자만 눌리고, 직접 X 표시를 켜고 끌 수 있습니다. 타이머와 레벨별 최고 기록 포함." />',
    '<meta name="description" content="Free sudoku in 10 levels. Pick a cell and only the numbers that fit can be placed, and you can cross numbers out with an X. Timer and best time for each level." />',
  ],
  [
    '<meta property="og:description" content="1~10레벨 스도쿠. 넣을 수 있는 숫자만 눌리고, X 표시로 직접 지워 가며 풉니다." />',
    '<meta property="og:description" content="Sudoku in 10 levels. Only numbers that fit can be placed, and you cross out the rest with an X." />',
  ],
  [
    '<p class="lead intro">칸을 고르면 <strong>넣을 수 있는 숫자만</strong> 눌립니다. 아닌 것 같은 숫자는 X 로 지워 두고 푸세요.</p>',
    '<p class="lead intro">Pick a cell and <strong>only the numbers that fit</strong> can be placed. Cross out the ones you rule out with an X as you go.</p>',
  ],
  ['aria-label="난이도 고르기"', 'aria-label="Choose a level"'],
  ['id="left">빈칸 -</span>', 'id="left">- left</span>'],
  ['id="pause">잠깐 멈춤</button>', 'id="pause">Pause</button>'],
  ['id="new">새 문제</button>', 'id="new">New puzzle</button>'],
  ['aria-label="스도쿠 판"', 'aria-label="Sudoku board"'],
  ['id="cover-go">눌러서 시작</button>', 'id="cover-go">Tap to start</button>'],
  ['aria-label="숫자 넣기"', 'aria-label="Enter a number"'],
  ['id="markmode" aria-pressed="false">X 표시</button>', 'id="markmode" aria-pressed="false">X mark</button>'],
  ['id="erase">지우기</button>', 'id="erase">Erase</button>'],
  ['id="undo">되돌리기</button>', 'id="undo">Undo</button>'],
  ['id="cands" aria-pressed="true">후보 보기</button>', 'id="cands" aria-pressed="true">Candidates</button>'],

  // 놀이 방법
  [
    '<dt>넣기</dt><dd>칸을 고르고 아래 숫자를 누릅니다. <strong>같은 줄·칸·상자에 이미 있는 숫자는 눌리지 않습니다.</strong></dd>',
    '<dt>Placing</dt><dd>Pick a cell and tap a number below. <strong>A number already in the same row, column or box can’t be pressed.</strong></dd>',
  ],
  [
    '<dt>X 표시</dt><dd><strong>X 표시</strong>를 켜고 숫자를 누르면 "이 칸엔 이 숫자가 아니다"라고 표시해 둡니다. 다시 누르면 풀립니다.</dd>',
    '<dt>X mark</dt><dd>Turn on <strong>X mark</strong> and tap a number to note “not this number in this cell”. Tap it again to clear the X.</dd>',
  ],
  [
    '<dt>후보 보기</dt><dd>빈칸에 작게 보이는 숫자가 지금 넣을 수 있는 후보입니다. X 로 지운 숫자는 사라집니다.</dd>',
    '<dt>Candidates</dt><dd>The small numbers in an empty cell are the ones that can still go there. Numbers you crossed out with an X disappear.</dd>',
  ],
  [
    '<dt>난이도</dt><dd>1~10레벨. 숫자가 적게 주어질수록, 또 어려운 풀이법이 필요할수록 레벨이 올라갑니다. <strong>10레벨은 단순 소거만으로는 풀리지 않습니다.</strong></dd>',
    '<dt>Levels</dt><dd>Levels 1 to 10. The fewer numbers you’re given and the harder the techniques needed, the higher the level. <strong>Level 10 can’t be solved by simple elimination alone.</strong></dd>',
  ],
  [
    '<dt>시간</dt><dd>첫 숫자를 넣을 때부터 잽니다. 레벨별 최고 기록이 이 브라우저에 남습니다.</dd>',
    '<dt>Time</dt><dd>The timer starts when you place your first number. Your best time for each level is kept in this browser.</dd>',
  ],
  [
    '<dt>다 풀면</dt><dd>폭죽이 터지고 <strong>같은 레벨의 새 문제로 곧 넘어갑니다.</strong> 멈추고 싶으면 다른 레벨을 누르세요. \'기록 공유\'를 누르면 기록 이미지를 인스타그램·틱톡·스레드 등에 올릴 수 있습니다(누르면 자동으로 넘어가지 않습니다).</dd>',
    '<dt>When you solve it</dt><dd>Confetti goes off and <strong>a new puzzle at the same level follows shortly.</strong> To stop, tap a different level. Tap ‘Share result’ to post your result image to Instagram, TikTok, Threads and more (the game won’t move on while you share).</dd>',
  ],
  [
    '<dt>전문가 모드</dt><dd>레벨마다 <strong>제한 시간 안에</strong> 풉니다. 1레벨 5분에서 레벨마다 2분씩 늘어 10레벨 23분. 그 레벨을 전문가로 풀 때마다 2%씩 줄고, 처음 시간의 절반에서 멈춥니다. \'눌러서 시작\'부터 재고, 시간이 다 되면 같은 레벨 새 문제로 다시 합니다. 전문가 기록은 명예의 전당에 올리지 않고 이 브라우저에만 남습니다.</dd>',
    '<dt>Expert mode</dt><dd>Solve each level <strong>within a time limit</strong>: 5 minutes at level 1, 2 more minutes per level, 23 minutes at level 10. Each time you solve that level in expert mode the limit shrinks by 2%, down to half the original. The clock starts at ‘Tap to start’, and if time runs out you get a new puzzle at the same level. Expert times don’t go to the Hall of Fame; they stay in this browser.</dd>',
  ],
  [
    '<dt>자판</dt><dd>화살표 이동 · 1~9 넣기 · 0/Backspace 지우기 · X 표시 모드 · P 멈춤 · N 새 문제 · Ctrl+Z 되돌리기</dd>',
    '<dt>Keyboard</dt><dd>Arrows move · 1–9 place · 0/Backspace erase · X mark mode · P pause · N new puzzle · Ctrl+Z undo</dd>',
  ],

  // 알려 드립니다
  [
    '<li>문제는 열 때마다 <strong>이 브라우저에서 새로 만듭니다.</strong> 답이 하나뿐인 문제만 냅니다.</li>',
    '<li>Each puzzle is <strong>generated fresh in this browser.</strong> Every puzzle has exactly one solution.</li>',
  ],
  [
    '<li>기록과 설정(보통·전문가 기록 따로, 모드)은 <strong>이 브라우저에만</strong> 남습니다. <strong>명예의 전당</strong>에 이니셜을 남길 때만 이니셜·기록·날짜를 순위표 서버에 저장합니다.</li>',
    '<li>Your records and settings (normal and expert records kept separately, and the mode) stay <strong>only in this browser</strong>. Only when you leave your initials in the <strong>Hall of Fame</strong> are the initials, time and date stored on the leaderboard server.</li>',
  ],
  [
    '<li>방문 통계를 보려고 Google 애널리틱스 쿠키를 씁니다. 시작·완성 여부만 집계하며 <strong>기록이나 조작은 보내지 않습니다.</strong></li>',
    '<li>We use Google Analytics cookies to count visits. Only whether you started or solved a puzzle is counted; <strong>your times and moves are not sent.</strong></li>',
  ],
]
