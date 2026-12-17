// 봄날 나사 풀기 영어 페이지 사전 (한국어 페이지: public/games/screws/index.html)
export const page = '/games/screws/'

export default [
  [
    '<meta name="description" content="90초 동안 겹겹이 쌓인 판에서 나사를 빼 같은 색 공구함에 담는 퍼즐. 1단계부터 단계를 이어 풀며 점수를 모읍니다. 맞는 공구함이 없으면 받침에 잠시 둡니다." />',
    '<meta name="description" content="A free 90-second screw puzzle: unscrew bolts from stacked plates and drop them into the box of the same color. Clear level after level from level 1 and score as much as you can. The tray holds screws until their box arrives." />',
  ],
  [
    '<meta property="og:description" content="90초 동안 나사를 빼서 같은 색 공구함에. 점수로 겨루는 나사 퍼즐." />',
    '<meta property="og:description" content="Unscrew every bolt into the box of its color in 90 seconds. A screw puzzle scored on points." />',
  ],
  [
    '<p class="lead intro"><strong>90초 동안 나사를 눌러 빼서</strong> 같은 색 공구함에 담으세요. 1단계부터 단계를 이어 풀며 점수를 모읍니다. 맞는 공구함이 없으면 받침에 잠시 놓여요.</p>',
    '<p class="lead intro"><strong>Tap screws to unscrew them for 90 seconds</strong> and drop them into the box of the same color. Clear level after level from level 1 and rack up points. If no box matches, a screw waits on the tray.</p>',
  ],
  [
    'id="mode-90" aria-pressed="true">90초</button>',
    'id="mode-90" aria-pressed="true">90 seconds</button>',
  ],
  [
    'id="mode-practice" aria-pressed="false">연습</button>',
    'id="mode-practice" aria-pressed="false">Practice</button>',
  ],
  [
    'id="level">1단계</span>',
    'id="level">Level 1</span>',
  ],
  [
    'id="left">나사 12개</span>',
    'id="left">12 screws</span>',
  ],
  [
    'id="again">다시</button>',
    'id="again">Restart</button>',
  ],
  [
    'aria-label="봄날 나사 풀기 게임 화면. 나사를 누르면 빠집니다. 자판으로는 방향키로 나사 고르기, 엔터로 빼기, Z 되돌리기."',
    'aria-label="Bomnal Screw Puzzle board. Tap a screw to take it out. On a keyboard: arrow keys choose a screw, Enter takes it out, Z undoes."',
  ],
  [
    'id="ask-title">지난번 2단계까지 했어요</p>',
    'id="ask-title">Last time you reached level 2</p>',
  ],
  [
    'id="ask-continue">이어서</button>',
    'id="ask-continue">Continue</button>',
  ],
  [
    'id="ask-restart">1단계부터 다시</button>',
    'id="ask-restart">Start over from level 1</button>',
  ],
  [
    'id="undo">되돌리기 3</button>',
    'id="undo">Undo 3</button>',
  ],
  [
    'id="add">받침 더하기 1</button>',
    'id="add">Add spot 1</button>',
  ],
  [
    'aria-pressed="false">무늬</button>',
    'aria-pressed="false">Patterns</button>',
  ],
  [
    '<dt>빼기</dt><dd>나사를 <strong>누르면 빙글 돌아 빠지고</strong>, 위쪽 <strong>같은 색 공구함</strong>으로 들어갑니다. 공구함 하나에 나사 3개가 차면 닫히고 다음 색 공구함이 옵니다. 오른쪽 위에 다음에 올 색이 보여요.</dd>',
    '<dt>Unscrewing</dt><dd><strong>Tap a screw and it spins out</strong>, then drops into <strong>the box of the same color</strong> at the top. When a box holds 3 screws it closes and a box of the next color arrives. The upcoming colors show at the top right.</dd>',
  ],
  [
    '<dt>가린 나사</dt><dd>판은 겹겹이 쌓여 있고, <strong>위 판에 가린 나사는 뺄 수 없습니다.</strong> 판에 나사가 <strong>하나만 남으면 그 나사를 축으로 매달려 돌고</strong>, 다 빼면 떨어지며 아래 나사가 드러납니다. 도는 길이나 떨어지는 길에 다른 판 나사가 있으면 <strong>거기에 걸려 멈춥니다.</strong> 걸린 판은 그 나사를 빼야 다시 움직여요.</dd>',
    '<dt>Covered screws</dt><dd>Plates are stacked in layers, and <strong>a screw under another plate can’t come out.</strong> When <strong>only one screw is left, the plate swings on it</strong>, and once every screw is out the plate falls and frees the screws underneath. If another plate’s screw is in the way, <strong>the plate catches on it and stops.</strong> It moves again once that screw is out.</dd>',
  ],
  [
    '<dt>받침</dt><dd>맞는 색 공구함이 없으면 나사는 <strong>받침(5칸)</strong>에 잠시 놓입니다. 그 색 공구함이 오면 받침에서 알아서 옮겨 가요. <strong>받침이 꽉 차면</strong> 공구함 색과 맞는 나사만 뺄 수 있고, 그것도 없으면 막힙니다.</dd>',
    '<dt>Tray</dt><dd>If no box matches, the screw waits on <strong>the tray (5 spots)</strong>. When a box of its color arrives, it moves over by itself. <strong>When the tray is full</strong>, only screws that match an open box can come out, and if there are none, you’re stuck.</dd>',
  ],
  [
    '<dt>통과</dt><dd>나사를 <strong>모두 빼고 받침도 비면</strong> 통과입니다. 같은 단계는 누구에게나 같은 판이고, 끝까지 풀리는 판만 냅니다. 남은 나사가 <strong>여섯 개 이하이고 어떤 순서로 빼도 풀리면</strong> 나머지는 알아서 빠집니다.</dd>',
    '<dt>Clearing a level</dt><dd>When <strong>every screw is out and the tray is empty</strong>, the level is cleared. A level is the same board for everyone, and every board is built to be solvable. Once <strong>six or fewer screws are left and any order would finish the board</strong>, the rest come out on their own.</dd>',
  ],
  [
    '<dt>도움</dt><dd>단계마다 <strong>되돌리기 3번</strong>(연습은 30단계부터 2번, 60단계부터 1번). <strong>받침 더하기</strong>는 받침을 한 칸 늘립니다. 90초 모드에서는 판마다 하나씩 주고 쓸 때마다 100점이, 되돌리기는 30점이 깎입니다. 연습에서는 1개로 시작해 5단계마다 하나씩 <strong>3개까지</strong> 모아 한 판에 한 번만 쓸 수 있어요. 판은 받침 더하기 없이도 풀리니, 실수했을 때 아껴 쓰세요.</dd>',
    '<dt>Help</dt><dd>Each level gives you <strong>3 undos</strong> (in practice, 2 from level 30 and 1 from level 60). An <strong>extra spot</strong> adds one tray spot. In 90-second mode you get one per board, and using it costs 100 points; an undo costs 30 points. In practice you start with 1 and earn one every 5 levels, holding <strong>up to 3</strong>, one per board. Every board can be solved without it, so save it for a mistake.</dd>',
  ],
  [
    '<dt>90초 모드</dt><dd>메인 모드입니다. <strong>1단계부터 전체 90초</strong> 안에 단계를 이어 풉니다. 나사/색이 12개/3색에서 18/5, 24/6, 30/8로 늘고, 통과하면 <strong>대기 없이 바로 다음 판</strong>으로 갑니다. 점수는 나사 10점, 공구함 완성 +50점, 단계 통과 200×단계점, 도움 없이 통과하면 완벽 +100점, 되돌리기 −30점, 받침 더하기 −100점입니다. 시간이 끝나면 <strong>부분 진행까지</strong> 점수로 셉니다. 막히면 같은 판을 처음부터 다시 하며 시계는 계속 갑니다. \'눌러서 시작\'부터 재고, 다른 탭을 보는 동안은 멈춥니다. 여유모드에서는 시간이 35% 늘어나지만 글로벌 순위에는 오르지 않습니다.</dd>',
    '<dt>90-second mode</dt><dd>The main mode. Clear level after level <strong>from level 1 within 90 seconds total</strong>. Screws/colors grow from 12/3 to 18/5, 24/6 and 30/8, and clearing a level takes you <strong>straight to the next board with no waiting</strong>. Scoring: 10 points per screw, +50 per filled box, 200×level for clearing, +100 perfect for clearing without help, −30 per undo and −100 per extra spot. When time runs out, <strong>partial progress still counts</strong>. If you get stuck, the same board restarts while the clock keeps running. The clock starts when you tap ‘Tap to start’ and pauses while you’re on another tab. Relaxed mode gives 35% more time but doesn’t count for the global ranking.</dd>',
  ],
  [
    '<dt>연습 모드</dt><dd>기존 보통 모드입니다. 시간 제한 없이 단계를 이어 가며, 나사 12개에서 시작해 18단계부터 42개, 색은 3가지에서 8가지까지 늘어납니다. 다시 오면 지난번 단계부터 이어서 할지 묻습니다. 연습 기록은 순위에 오르지 않습니다.</dd>',
    '<dt>Practice mode</dt><dd>The old normal mode. Work through levels with no time limit, starting with 12 screws and reaching 42 from level 18, with colors growing from 3 to 8. When you come back, you’re asked whether to continue where you left off. Practice results are not ranked.</dd>',
  ],
  [
    '<dt>무늬</dt><dd>색이 헷갈리면 \'무늬\'를 켜세요. 나사 머리에 색마다 다른 모양이 찍힙니다.</dd>',
    '<dt>Patterns</dt><dd>If colors are hard to tell apart, turn on ‘Patterns’. Each color gets its own symbol on the screw head.</dd>',
  ],
  [
    '<dt>요령</dt><dd>받침은 아껴 두세요. 지금 열린 공구함 색 나사를 먼저 빼고, 다음에 올 색을 보며 가린 판을 치울 순서를 정하세요.</dd>',
    '<dt>Tips</dt><dd>Save your tray spots. Take out screws that match an open box first, and use the upcoming colors to decide which plates to clear next.</dd>',
  ],
  [
    '<dt>명예의 전당</dt><dd><strong>90초 리그</strong> 하나입니다. 90초 점수가 높을수록 위입니다. 순위에 들면 이니셜을 남길 수 있습니다. <strong>연습 모드는 순위에서 빠지고</strong>, 여유모드 기록도 글로벌 순위에 오르지 않습니다.</dd>',
    '<dt>Hall of Fame</dt><dd>One league: the <strong>90-second league</strong>. Higher 90-second scores rank higher, and you can leave your initials when you make the board. <strong>Practice mode is not ranked</strong>, and relaxed-mode scores don’t count for the global ranking either.</dd>',
  ],
  [
    '<dt>자판</dt><dd>방향키 나사 고르기 · 엔터(스페이스) 빼기 · Z 되돌리기 · M 소리</dd>',
    '<dt>Keyboard</dt><dd>Arrow keys choose a screw · Enter (Space) takes it out · Z undo · M sound</dd>',
  ],

  // 알려 드립니다
  [
    '<li>판은 단계 번호로 <strong>이 브라우저에서 만듭니다.</strong> 판을 받아 오지 않습니다.</li>',
    '<li>Boards are <strong>generated in this browser</strong> from the level number. Nothing is downloaded.</li>',
  ],
  [
    '<li>연습 단계·하던 판·최고 기록·90초 최고 점수·모드·무늬 설정은 <strong>이 브라우저에만</strong> 남습니다. <strong>명예의 전당</strong>에 이니셜을 남길 때만 이니셜·점수·날짜를 순위표 서버에 저장합니다. 연습으로 다시 오면 지난번 단계부터 이어서 할지, 1단계부터 다시 할지 묻습니다(1단계부터 다시 해도 최고 기록은 남습니다).</li>',
    '<li>Your practice level, board in progress, best record, best 90-second score, mode and pattern setting are saved <strong>only in this browser</strong>. Only when you leave your initials in the <strong>Hall of Fame</strong> are your initials, score and date stored on the ranking server. When you come back to practice, you’re asked whether to continue or start over from level 1 (your best record stays either way).</li>',
  ],
  [
    '<li>연습에서 단계를 통과하고 \'기록 공유\'를 누르면 기록 이미지를 <strong>이 브라우저에서 만들어</strong> 고르신 앱(인스타그램·틱톡·스레드 등)으로 바로 보냅니다. 봄날웍스 서버로는 보내지 않습니다.</li>',
    '<li>When you clear a level in practice and tap ‘Share result’, the image is <strong>made in this browser</strong> and goes straight to the app you pick (Instagram, TikTok, Threads and so on). Nothing is sent to Bomnal Works’ servers.</li>',
  ],
  [
    '<li>방문 통계를 보려고 Google 애널리틱스 쿠키를 씁니다. 시작·통과했다는 사실만 집계하며 <strong>단계나 조작은 보내지 않습니다.</strong></li>',
    '<li>We use Google Analytics cookies to count visits. Only the fact that you started or cleared a level is counted; <strong>your level and moves are not sent.</strong></li>',
  ],
]
