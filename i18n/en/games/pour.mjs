// 봄날 물감 퍼즐 영어 페이지 사전 (한국어 페이지: public/games/pour/index.html)
export const page = '/games/pour/'

export default [
  [
    '<meta name="description" content="섞인 물감을 시험관끼리 옮겨 담아 한 관에 한 색씩 모으는 퍼즐. 맨 위 색이 같은 관이나 빈 관에만 부을 수 있습니다. 단계마다 색이 늘어납니다." />',
    '<meta name="description" content="A free color sorting puzzle: pour paint between tubes until each one holds a single color. Pour only onto a matching top color or into an empty tube. More colors every level." />',
  ],
  [
    '<meta property="og:description" content="섞인 물감을 옮겨 담아 한 관에 한 색씩. 같은 색 위나 빈 관에만 부을 수 있어요." />',
    '<meta property="og:description" content="Pour the paint until every tube holds one color. Only onto the same color or into an empty tube." />',
  ],
  [
    '<p class="lead intro">관을 <strong>하나 누르고 다른 관을 누르면</strong> 맨 위 물감이 옮겨 갑니다. 같은 색 위나 빈 관에만 부을 수 있어요. 모든 관을 한 색씩 채우면 통과.</p>',
    '<p class="lead intro"><strong>Tap a tube, then another</strong> to pour the top paint across. You can only pour onto the same color or into an empty tube. Fill every tube with a single color to clear the level.</p>',
  ],
  ['id="level">1단계</span>', 'id="level">Level 1</span>'],
  ['id="moves">0번</span>', 'id="moves">0 pours</span>'],
  ['id="again">다시</button>', 'id="again">Restart</button>'],
  [
    'aria-label="봄날 물감 퍼즐 게임 화면. 관을 하나 누르고 부을 관을 누릅니다. 자판으로는 방향키로 관 고르기, 엔터로 집기·붓기, Z 되돌리기, H 힌트."',
    'aria-label="Bomnal Paint Puzzle board. Tap a tube, then the tube to pour into. On a keyboard: arrow keys choose a tube, Enter picks up and pours, Z undoes, H gives a hint."',
  ],
  ['id="ask-title">지난번 2단계까지 했어요</p>', 'id="ask-title">Last time you reached level 2</p>'],
  ['id="ask-continue">이어서</button>', 'id="ask-continue">Continue</button>'],
  ['id="ask-restart">1단계부터 다시</button>', 'id="ask-restart">Start over from level 1</button>'],
  ['id="undo">되돌리기 5</button>', 'id="undo">Undo 5</button>'],
  ['id="add">관 더하기 1</button>', 'id="add">Add tube 1</button>'],
  ['id="hint">힌트 2</button>', 'id="hint">Hint 2</button>'],
  ['aria-pressed="false">무늬</button>', 'aria-pressed="false">Patterns</button>'],

  // 놀이 방법
  [
    '<dt>붓기</dt><dd>관을 <strong>하나 누르면 살짝 들리고</strong>, 다른 관을 누르면 맨 위 물감이 그쪽으로 옮겨 갑니다. 같은 색이 위에 여러 칸 이어져 있으면 들어갈 만큼 한꺼번에 갑니다. 들린 관을 한 번 더 누르면 내려놓습니다.</dd>',
    '<dt>Pouring</dt><dd><strong>Tap a tube and it lifts a little</strong>; tap another tube and the top paint pours across. If the same color is stacked several layers deep on top, as much as fits pours at once. Tap the lifted tube again to put it down.</dd>',
  ],
  [
    '<dt>부을 수 있는 곳</dt><dd><strong>빈 관</strong>이나 <strong>맨 위가 같은 색인 관</strong>에만 부을 수 있습니다. 관 하나에는 네 칸까지 들어갑니다.</dd>',
    '<dt>Where you can pour</dt><dd>Only into <strong>an empty tube</strong> or <strong>a tube whose top color matches</strong>. Each tube holds four layers.</dd>',
  ],
  [
    '<dt>통과</dt><dd>모든 관이 <strong>한 색으로 꽉 차거나 비면</strong> 다음 단계로. 색 3가지에서 시작해 단계가 오를수록 늘어 17단계부터 12가지입니다. 같은 단계는 누구에게나 같은 판이고, 모두 풀리는 판인지 확인한 뒤 냅니다.</dd>',
    '<dt>Clearing a level</dt><dd>When every tube is <strong>full of one color or empty</strong>, you move on. It starts with 3 colors and adds more as you climb, up to 12 from level 17. A level is the same board for everyone, and every board is checked to be solvable before you get it.</dd>',
  ],
  [
    '<dt>가린 판</dt><dd>20단계부터 짝수 단계, 40단계부터는 모든 단계에서 <strong>맨 위 칸만 보입니다.</strong> 위 칸을 부어 내면 그 아래 색이 드러납니다.</dd>',
    '<dt>Hidden boards</dt><dd>On even levels from 20, and on every level from 40, <strong>only the top layer is visible.</strong> Pour off the top to reveal the color underneath.</dd>',
  ],
  [
    '<dt>도움</dt><dd>단계마다 <strong>되돌리기 5번 · 빈 관 하나 더 · 힌트 2번</strong>. 30단계부터 되돌리기 3번 · 힌트 1번, 50단계부터 관 더하기 없음, 60단계부터 되돌리기 1번, 70단계부터 힌트 없음. 45·70단계부터는 판을 여러 번 만들어 그중 가장 엉킨 판을 냅니다. 힌트는 지금 판에서 끝까지 풀리는 길의 다음 한 수를 알려 줍니다. 이미 막힌 판이면 되돌리라고 알려 주고 힌트는 줄지 않습니다.</dd>',
    '<dt>Help</dt><dd>Each level gives you <strong>5 undos · 1 extra empty tube · 2 hints</strong>. From level 30: 3 undos and 1 hint. From 50: no extra tube. From 60: 1 undo. From 70: no hints. From levels 45 and 70, several boards are generated and the most tangled one is used. A hint shows the next move on a path that solves the board from where you are. If the board is already stuck, it tells you to undo, and the hint isn’t used up.</dd>',
  ],
  [
    '<dt>전문가 모드</dt><dd>같은 판을 <strong>시간 안에</strong> 풉니다. 색 하나에 12초(1단계 36초)로 시작해 색 하나 몫이 단계마다 2%씩 줄고, 가린 판은 시간을 조금 더 줍니다. 관 하나를 처음 다 채우면 몇 초 더 받습니다. \'눌러서 시작\'부터 재고, 다른 탭을 보는 동안은 멈춥니다. 시간이 다 되면 그 단계를 처음부터. 보통·전문가 단계는 따로 이어 가며, 전문가는 하던 판을 저장하지 않습니다.</dd>',
    '<dt>Expert mode</dt><dd>Solve the same boards <strong>against the clock</strong>. You start with 12 seconds per color (36 seconds on level 1), and the time per color drops 2% every level; hidden boards get a little extra. Filling a tube for the first time earns a few more seconds. The clock starts when you tap ‘Tap to start’ and pauses while you’re on another tab. If time runs out, you replay that level from the start. Normal and expert progress are kept separately, and expert mode doesn’t save a board in progress.</dd>',
  ],
  [
    '<dt>무늬</dt><dd>색이 헷갈리면 \'무늬\'를 켜세요. 색마다 다른 모양이 물감 위에 찍힙니다.</dd>',
    '<dt>Patterns</dt><dd>If colors are hard to tell apart, turn on ‘Patterns’. Each color gets its own symbol printed on the paint.</dd>',
  ],
  [
    '<dt>요령</dt><dd>빈 관은 아껴 두세요. 같은 색을 한 관에 모아 가며, 빈 관에는 꼭 필요할 때만 붓습니다. 막힌 것 같으면 되돌리기로 몇 수 물러나 다른 길을 찾아보세요.</dd>',
    '<dt>Tips</dt><dd>Save your empty tubes. Gather each color into one tube, and pour into an empty tube only when you must. If you feel stuck, undo a few moves and look for another way.</dd>',
  ],
  [
    '<dt>명예의 전당</dt><dd><strong>보통 리그와 전문가 리그</strong>가 따로입니다. 1단계부터 이어서 <strong>통과한 단계가 많을수록 위</strong>, 같으면 <strong>걸린 시간이 짧은 사람이 위</strong>입니다. 걸린 시간에는 실패하고 다시 한 시간도 들어가고, 다른 탭을 보던 시간은 빠집니다. 처음 순위에 들 때 이니셜을 한 번 남기면, 그 뒤로는 단계를 깰 때마다 같은 이니셜 기록이 저절로 바뀝니다. 링크로 건너뛴 단계나 이 기능 전부터 하던 단계는 세지 않으니, 순위에 오르려면 1단계부터 다시 시작하세요.</dd>',
    '<dt>Hall of Fame</dt><dd><strong>Normal and expert leagues</strong> are ranked separately. <strong>The more levels you clear in a row from level 1, the higher you rank</strong>; on a tie, <strong>the shorter time wins</strong>. Time includes retries after a failed attempt, and time spent on other tabs isn’t counted. Leave your initials once when you first make the board, and after that your entry updates on its own each time you clear a level. Levels skipped through a link, or played before this feature existed, don’t count, so start again from level 1 to get ranked.</dd>',
  ],
  [
    '<dt>자판</dt><dd>방향키 관 고르기 · 엔터(스페이스) 집기·붓기 · Esc 내려놓기 · Z 되돌리기 · H 힌트 · M 소리</dd>',
    '<dt>Keyboard</dt><dd>Arrow keys choose a tube · Enter (Space) picks up and pours · Esc puts it down · Z undo · H hint · M sound</dd>',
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
