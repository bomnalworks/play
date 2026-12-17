// 봄날 스도쿠 영어 페이지 사전 (한국어 페이지: public/games/sudoku/index.html)
export const page = '/games/sudoku/'

export default [
  ['<meta name="description" content="90초 스도쿠. 1레벨부터 90초 동안 맞힌 칸으로 점수를 모으고, 판을 완성하면 다음 레벨로 넘어갑니다. 넣을 수 있는 숫자만 눌리고 X 표시도 됩니다. 1~10레벨 연습 모드와 90초 명예의 전당 포함." />', '<meta name="description" content="90-second sudoku. Start at level 1 and score points for every cell you get right in 90 seconds; solve the grid and the next level follows. Only numbers that fit can be placed, and you can cross numbers out with an X. Levels 1-10 practice mode and a 90-second Hall of Fame included." />'],
  ['<meta property="og:description" content="90초 동안 맞힌 칸으로 점수를 모으는 스도쿠. 넣을 수 있는 숫자만 눌리고, X 표시로 지워 가며 풉니다." />', '<meta property="og:description" content="Sudoku where you score for every cell you get right in 90 seconds. Only numbers that fit can be placed, and you cross out the rest with an X." />'],
  ['<p class="lead intro"><strong>90초 동안</strong> 맞힌 칸으로 점수를 모으세요. 칸을 고르면 <strong>넣을 수 있는 숫자만</strong> 눌립니다.</p>', '<p class="lead intro">Score points for every cell you get right in <strong>90 seconds</strong>. Pick a cell and <strong>only the numbers that fit</strong> can be placed.</p>'],
  ['id="mode-90" aria-pressed="true">90초</button>', 'id="mode-90" aria-pressed="true">90 sec</button>'],
  ['id="mode-practice" aria-pressed="false">연습</button>', 'id="mode-practice" aria-pressed="false">Practice</button>'],
  ['aria-label="난이도 고르기"', 'aria-label="Choose a level"'],
  ['id="left">빈칸 -</span>', 'id="left">- left</span>'],
  ['id="pause">잠깐 멈춤</button>', 'id="pause">Pause</button>'],
  ['id="new">다시</button>', 'id="new">Restart</button>'],
  ['aria-label="스도쿠 판"', 'aria-label="Sudoku board"'],
  ['id="cover-go">눌러서 시작</button>', 'id="cover-go">Tap to start</button>'],
  ['aria-label="숫자 넣기"', 'aria-label="Enter a number"'],
  ['id="markmode" aria-pressed="false">X 표시</button>', 'id="markmode" aria-pressed="false">X mark</button>'],
  ['id="erase">지우기</button>', 'id="erase">Erase</button>'],
  ['id="undo">되돌리기</button>', 'id="undo">Undo</button>'],
  ['id="cands" aria-pressed="true">후보 보기</button>', 'id="cands" aria-pressed="true">Candidates</button>'],

  // 놀이 방법
  [
    '<dt>90초 모드</dt><dd>메인 모드입니다. <strong>1레벨 문제부터 전체 90초</strong> 동안 풉니다. \'눌러서 시작\'을 누르면 시계가 돌고, 판을 완성하면 잠깐 뒤 <strong>다음 레벨 문제로 저절로</strong> 넘어갑니다(남은 시간은 그대로 이어집니다). 문제는 <strong>모두에게 같습니다</strong>. 다른 탭을 보는 동안은 시계가 멈춥니다.</dd>',
    '<dt>90-second mode</dt><dd>The main mode. You solve within <strong>90 seconds in total, starting with a level 1 puzzle</strong>. Tap ‘Tap to start’ and the clock runs; solve the grid and <strong>the next level’s puzzle follows automatically</strong> a moment later (your remaining time carries over). The puzzles are <strong>the same for everyone</strong>. The clock pauses while you look at another tab.</dd>',
  ],
  [
    '<dt>점수</dt><dd>맞힌 칸 <strong>100점</strong>, 틀린 칸 <strong>50점을 뺍니다</strong>. 가로·세로줄이나 3×3 상자를 완성하면 <strong>150점</strong>, 판을 다 풀면 <strong>500점</strong>을 더합니다. 맞힌 칸은 초록, 틀린 칸은 빨강으로 바로 보여 주고, 시간이 끝나면 <strong>부분 진행까지</strong> 점수로 셉니다. 지웠다 다시 넣어도 같은 칸으로 두 번 받지는 못합니다.</dd>',
    '<dt>Scoring</dt><dd>A correct cell scores <strong>100 points</strong> and a wrong one <strong>subtracts 50</strong>. Completing a row, column or 3×3 box adds <strong>150 points</strong>, and solving the whole grid adds <strong>500</strong>. Correct cells turn green and wrong ones red right away, and when time runs out <strong>partial progress still counts</strong>. Erasing and re-entering a cell doesn’t score twice.</dd>',
  ],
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
    '<dt>연습 모드</dt><dd>기존 레벨 모드입니다. <strong>1~10레벨</strong>을 골라 <strong>시간 제한 없이</strong> 풉니다. 숫자가 적게 주어질수록, 또 어려운 풀이법이 필요할수록 레벨이 올라가고 <strong>10레벨은 단순 소거만으로는 풀리지 않습니다.</strong> 첫 숫자를 넣을 때부터 재며 레벨별 <strong>최고 기록</strong>이 이 브라우저에 남습니다. 연습 기록은 <strong>순위에 오르지 않습니다.</strong> 다 풀면 폭죽이 터지고 같은 레벨의 새 문제로 곧 넘어갑니다(\'기록 공유\'를 누르면 자동으로 넘어가지 않습니다).</dd>',
    '<dt>Practice mode</dt><dd>The original level mode. Pick <strong>levels 1 to 10</strong> and solve with <strong>no time limit</strong>. The fewer numbers you’re given and the harder the techniques needed, the higher the level, and <strong>level 10 can’t be solved by simple elimination alone</strong>. The timer starts when you place your first number, and your <strong>best time for each level</strong> is kept in this browser. Practice records <strong>don’t go on the leaderboard</strong>. Solve it and confetti goes off, then a new puzzle at the same level follows shortly (the game won’t move on while you share your result).</dd>',
  ],
  [
    '<dt>명예의 전당</dt><dd><strong>90초 리그</strong> 하나입니다. 점수가 높을수록 위이고, 순위에 들면 이니셜을 남길 수 있습니다. <strong>연습 모드는 순위에서 빠지고</strong>, 여유모드 기록도 글로벌 순위에 오르지 않습니다.</dd>',
    '<dt>Hall of Fame</dt><dd>There is one <strong>90-second league</strong>. Higher scores rank higher, and if you make the top 5 you can leave your initials. <strong>Practice mode is excluded from the rankings</strong>, and relaxed-mode records don’t go on the global leaderboard either.</dd>',
  ],
  [
    '<dt>여유모드</dt><dd>켜면 90초가 <strong>35% 늘어나지만</strong>, 그 판은 <strong>글로벌 순위에 오르지 않고</strong> 내 기기에만 기록됩니다.</dd>',
    '<dt>Relaxed mode</dt><dd>Turn it on and the 90 seconds <strong>grow by 35%</strong>, but that run <strong>doesn’t go on the global leaderboard</strong> and is recorded only on your device.</dd>',
  ],
  [
    '<dt>자판</dt><dd>화살표 이동 · 1~9 넣기 · 0/Backspace 지우기 · X 표시 모드 · P 멈춤 · N 다시 · Ctrl+Z 되돌리기</dd>',
    '<dt>Keyboard</dt><dd>Arrows move · 1–9 place · 0/Backspace erase · X mark mode · P pause · N restart · Ctrl+Z undo</dd>',
  ],

  // 알려 드립니다
  [
    '<li>90초 문제는 정해져 있어 <strong>모두에게 같고</strong>, 연습 문제는 열 때마다 <strong>이 브라우저에서 새로 만듭니다.</strong> 답이 하나뿐인 문제만 냅니다.</li>',
    '<li>The 90-second puzzles are fixed, so they are <strong>the same for everyone</strong>; practice puzzles are <strong>generated fresh in this browser</strong> each time. Every puzzle has exactly one solution.</li>',
  ],
  [
    '<li>최고 점수와 연습 기록, 모드 설정은 <strong>이 브라우저에만</strong> 남습니다. <strong>명예의 전당</strong>에 이니셜을 남길 때만 이니셜·점수·날짜를 순위표 서버에 저장합니다.</li>',
    '<li>Your best score, practice records and mode setting stay <strong>only in this browser</strong>. Only when you leave your initials in the <strong>Hall of Fame</strong> are the initials, score and date stored on the leaderboard server.</li>',
  ],
  [
    '<li>방문 통계를 보려고 Google 애널리틱스 쿠키를 씁니다. 시작·완성 여부(모드 구분)만 집계하며 <strong>점수나 조작은 보내지 않습니다.</strong></li>',
    '<li>We use Google Analytics cookies to count visits. Only whether you started or solved a puzzle (by mode) is counted; <strong>your score and moves are not sent</strong>.</li>',
  ],
]
