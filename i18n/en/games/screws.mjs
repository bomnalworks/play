// 봄날 나사 풀기 영어 페이지 사전 (한국어 페이지: public/games/screws/index.html)
export const page = '/games/screws/'

export default [
  [
    '<meta name="description" content="겹겹이 쌓인 판에서 나사를 빼 같은 색 공구함에 담는 퍼즐. 위 판에 가린 나사는 뺄 수 없고, 맞는 공구함이 없으면 받침에 잠시 둡니다. 받침이 꽉 차기 전에 다 빼면 통과." />',
    '<meta name="description" content="A free screw puzzle: unscrew bolts from stacked plates and drop them into the box of the same color. Screws under another plate can’t come out, and the tray holds the rest until their box arrives. Clear every screw before the tray fills up." />',
  ],
  [
    '<meta property="og:description" content="나사를 빼서 같은 색 공구함에. 받침이 꽉 차기 전에 다 빼면 통과." />',
    '<meta property="og:description" content="Unscrew every bolt into the box of its color. Clear them all before the tray fills up." />',
  ],
  [
    '<p class="lead intro"><strong>나사를 누르면 빠져서</strong> 같은 색 공구함으로 들어갑니다. 맞는 공구함이 없으면 받침에 잠시 놓여요. 받침이 꽉 차기 전에 나사를 다 빼면 통과.</p>',
    '<p class="lead intro"><strong>Tap a screw to unscrew it</strong> and it drops into the box of the same color. If no box matches, it waits on the tray. Take out every screw before the tray fills up to clear the level.</p>',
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
    '<dt>통과</dt><dd>나사를 <strong>모두 빼고 받침도 비면</strong> 다음 단계로. 나사 12개에서 시작해 18단계부터 42개, 색은 3가지에서 8가지까지 늘어납니다. 같은 단계는 누구에게나 같은 판이고, 끝까지 풀리는 판만 냅니다. 남은 나사가 <strong>여섯 개 이하이고 어떤 순서로 빼도 풀리면</strong> 나머지는 알아서 빠집니다.</dd>',
    '<dt>Clearing a level</dt><dd>When <strong>every screw is out and the tray is empty</strong>, you move on. It starts with 12 screws and reaches 42 from level 18, with colors growing from 3 to 8. A level is the same board for everyone, and every board is built to be solvable. Once <strong>six or fewer screws are left and any order would finish the board</strong>, the rest come out on their own.</dd>',
  ],
  [
    '<dt>도움</dt><dd>단계마다 <strong>되돌리기 3번</strong>, 30단계부터 2번, 60단계부터 1번. <strong>받침 더하기</strong>는 받침을 한 칸 늘리는데, 단계마다 주지 않고 1개로 시작해 5단계마다 하나씩 <strong>3개까지</strong> 모입니다. 한 판에 한 번만 쓸 수 있어요. 판은 받침 더하기 없이도 풀리니, 실수했을 때 아껴 쓰세요.</dd>',
    '<dt>Help</dt><dd>Each level gives you <strong>3 undos</strong> (2 from level 30, 1 from level 60). An <strong>extra spot</strong> adds one tray spot. You start with 1 and earn one every 5 levels, holding <strong>up to 3</strong>. One per board. Every board can be solved without it, so save it for a mistake.</dd>',
  ],
  [
    '<dt>전문가 모드</dt><dd>같은 판을 <strong>시간 안에</strong> 풉니다. 나사 하나에 2.6초로 시작해 단계마다 1%씩 줄어듭니다(1.5초까지). 공구함 하나를 채울 때마다 1.5초 더 받습니다. \'눌러서 시작\'부터 재고, 다른 탭을 보는 동안은 멈춥니다. 시간이 다 되면 그 단계를 처음부터. 보통·전문가 단계는 따로 이어 가며, 전문가는 하던 판을 저장하지 않습니다.</dd>',
    '<dt>Expert mode</dt><dd>Solve the same boards <strong>against the clock</strong>. You start with 2.6 seconds per screw, dropping 1% every level (down to 1.5 seconds). Each box you fill earns 1.5 more seconds. The clock starts when you tap ‘Tap to start’ and pauses while you’re on another tab. If time runs out, you replay that level from the start. Normal and expert progress are kept separately, and expert mode doesn’t save a board in progress.</dd>',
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
    '<dt>명예의 전당</dt><dd><strong>보통 리그와 전문가 리그</strong>가 따로입니다. 1단계부터 이어서 <strong>통과한 단계가 많을수록 위</strong>, 같으면 <strong>걸린 시간이 짧은 사람이 위</strong>입니다. 걸린 시간에는 실패하고 다시 한 시간도 들어가고, 다른 탭을 보던 시간은 빠집니다. 처음 순위에 들 때 이니셜을 한 번 남기면, 그 뒤로는 단계를 깰 때마다 같은 이니셜 기록이 저절로 바뀝니다. 링크로 건너뛴 단계는 세지 않습니다.</dd>',
    '<dt>Hall of Fame</dt><dd><strong>Normal and expert leagues</strong> are ranked separately. <strong>The more levels you clear in a row from level 1, the higher you rank</strong>; on a tie, <strong>the shorter time wins</strong>. Time includes retries after a failed attempt, and time spent on other tabs isn’t counted. Leave your initials once when you first make the board, and after that your entry updates on its own each time you clear a level. Levels skipped through a link don’t count.</dd>',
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
    '<li>지금 단계·하던 판·최고 기록·순위용 기록(단계와 걸린 시간)·모드·무늬 설정은 <strong>이 브라우저에만</strong> 남습니다(보통·전문가 따로). <strong>명예의 전당</strong>에 이니셜을 남길 때만 이니셜·기록·날짜를 순위표 서버에 저장합니다. 다시 오면 지난번 단계부터 이어서 할지, 1단계부터 다시 할지 묻습니다(1단계부터 다시 해도 최고 기록은 남습니다).</li>',
    '<li>Your level, board in progress, best record, ranking record (levels and time taken), mode and pattern setting are saved <strong>only in this browser</strong> (normal and expert separately). Only when you leave your initials in the <strong>Hall of Fame</strong> are your initials, record and date stored on the ranking server. When you come back, you’re asked whether to continue or start over from level 1 (your best record stays either way).</li>',
  ],
  [
    '<li>단계를 통과하고 \'기록 공유\'를 누르면 기록 이미지를 <strong>이 브라우저에서 만들어</strong> 고르신 앱(인스타그램·틱톡·스레드 등)으로 바로 보냅니다. 봄날웍스 서버로는 보내지 않습니다.</li>',
    '<li>When you clear a level and tap ‘Share result’, the image is <strong>made in this browser</strong> and goes straight to the app you pick (Instagram, TikTok, Threads and so on). Nothing is sent to Bomnal Works’ servers.</li>',
  ],
  [
    '<li>방문 통계를 보려고 Google 애널리틱스 쿠키를 씁니다. 시작·통과했다는 사실만 집계하며 <strong>단계나 조작은 보내지 않습니다.</strong></li>',
    '<li>We use Google Analytics cookies to count visits. Only the fact that you started or cleared a level is counted; <strong>your level and moves are not sent.</strong></li>',
  ],
]
