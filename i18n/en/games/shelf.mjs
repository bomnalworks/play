// 봄날 선반 정리 영어 페이지 사전 (한국어 페이지: public/games/shelf/index.html)
export const page = '/games/shelf/'

export default [
  [
    '<meta name="description" content="선반 위 물건을 옮겨 같은 물건 셋을 한 칸에 모으면 사라지는 정리 퍼즐. 앞줄을 비우면 뒷줄 물건이 앞으로 나옵니다. 단계마다 선반과 물건이 늘어납니다." />',
    '<meta name="description" content="A free shelf sorting puzzle: move items between shelves and line up three of a kind to clear them. Empty a front row and the row behind slides forward. More shelves and items every level." />',
  ],
  [
    '<meta property="og:description" content="같은 물건 셋을 한 칸에 모으면 사라져요. 선반을 모두 비우면 통과." />',
    '<meta property="og:description" content="Line up three of a kind to clear them. Empty every shelf to win." />',
  ],
  [
    '<p class="lead intro">물건을 <strong>하나 누르고 다른 선반을 누르면</strong> 그 선반 빈 칸으로 옮겨 갑니다. 한 칸에 <strong>같은 물건 셋</strong>이 모이면 사라지고 뒷줄 물건이 앞으로 나와요. 선반을 모두 비우면 통과.</p>',
    '<p class="lead intro"><strong>Tap an item, then another shelf</strong> to move it into a free spot there. Line up <strong>three of the same item</strong> on a shelf and they vanish, and the row behind slides forward. Empty every shelf to clear the level.</p>',
  ],
  ['id="level">1단계</span>', 'id="level">Level 1</span>'],
  ['id="moves">0번</span>', 'id="moves">0 moves</span>'],
  ['id="again">다시</button>', 'id="again">Restart</button>'],
  [
    'aria-label="봄날 선반 정리 게임 화면. 물건을 하나 누르고 놓을 선반을 누릅니다. 끌어다 놓아도 됩니다. 자판으로는 방향키로 칸 고르기, 엔터로 집기·놓기, Z 되돌리기, H 힌트."',
    'aria-label="Bomnal Shelf Sort board. Tap an item, then the shelf to put it on, or drag it there. On a keyboard: arrow keys choose a spot, Enter picks up and puts down, Z undoes, H gives a hint."',
  ],
  ['id="ask-title">지난번 2단계까지 했어요</p>', 'id="ask-title">Last time you reached level 2</p>'],
  ['id="ask-continue">이어서</button>', 'id="ask-continue">Continue</button>'],
  ['id="ask-restart">1단계부터 다시</button>', 'id="ask-restart">Start over from level 1</button>'],
  ['id="undo">되돌리기 5</button>', 'id="undo">Undo 5</button>'],
  ['id="add">선반 더하기 1</button>', 'id="add">Add shelf 1</button>'],
  ['id="hint">힌트 2</button>', 'id="hint">Hint 2</button>'],

  // 놀이 방법
  [
    '<dt>옮기기</dt><dd>물건을 <strong>하나 누르면 살짝 들리고</strong>, 다른 선반을 누르면 그 선반 앞줄 빈 칸으로 옮겨 갑니다. 빈 칸을 콕 집어 누르면 그 칸에 놓입니다. 끌어다 놓아도 됩니다. 들린 물건을 한 번 더 누르면 내려놓습니다.</dd>',
    '<dt>Moving</dt><dd><strong>Tap an item and it lifts a little</strong>; tap another shelf and it moves into a free spot in that shelf’s front row. Tap a particular free spot to put it exactly there. You can also drag it. Tap the lifted item again to put it down.</dd>',
  ],
  [
    '<dt>치우기</dt><dd>선반 앞줄 세 칸이 <strong>같은 물건 셋</strong>이 되면 사라집니다. 앞줄이 다 비면 <strong>뒷줄 물건이 앞으로</strong> 나옵니다. 뒷줄은 흐리게 엿보이고, 그 뒤로 몇 줄 더 있는지는 선반 오른쪽 위에 적힙니다.</dd>',
    '<dt>Clearing</dt><dd>When a shelf’s three front spots hold <strong>three of the same item</strong>, they vanish. When a front row is empty, <strong>the row behind slides forward</strong>. You can see a faint peek of the next row, and the top right of the shelf shows how many more rows wait behind it.</dd>',
  ],
  [
    '<dt>통과</dt><dd>모든 선반이 <strong>비면</strong> 다음 단계로. 선반 4개·물건 3가지에서 시작해 단계가 오를수록 선반과 물건이 늘어 18단계부터 12가지입니다. 같은 단계는 누구에게나 같은 판이고, 모두 풀리는 판만 냅니다.</dd>',
    '<dt>Clearing a level</dt><dd>When every shelf is <strong>empty</strong>, you move on. It starts with 4 shelves and 3 kinds of items and adds more as you climb, up to 12 kinds from level 18. A level is the same board for everyone, and every board is solvable.</dd>',
  ],
  [
    '<dt>가린 판</dt><dd>20단계부터 짝수 단계, 40단계부터는 모든 단계에서 <strong>뒷줄이 물음표로 가려집니다.</strong> 앞으로 나와야 무엇인지 보입니다.</dd>',
    '<dt>Hidden boards</dt><dd>On even levels from 20, and on every level from 40, <strong>back rows show as question marks.</strong> You only see what they are once they slide forward.</dd>',
  ],
  [
    '<dt>도움</dt><dd>단계마다 <strong>되돌리기 5번 · 빈 선반 하나 더 · 힌트 2번</strong>. 30단계부터 되돌리기 3번 · 힌트 1번, 50단계부터 선반 더하기 없음, 60단계부터 되돌리기 1번, 70단계부터 힌트 없음. 단계가 오를수록 빈 칸이 줄고 판이 더 엉킵니다. 힌트는 지금 판에서 끝까지 풀리는 길의 다음 한 수를 알려 줍니다. 이미 막힌 판이면 되돌리라고 알려 주고 힌트는 줄지 않습니다.</dd>',
    '<dt>Help</dt><dd>Each level gives you <strong>5 undos · 1 extra empty shelf · 2 hints</strong>. From level 30: 3 undos and 1 hint. From 50: no extra shelf. From 60: 1 undo. From 70: no hints. Higher levels have fewer free spots and more tangled boards. A hint shows the next move on a path that solves the board from where you are. If the board is already stuck, it tells you to undo, and the hint isn’t used up.</dd>',
  ],
  [
    '<dt>전문가 모드</dt><dd>같은 판을 <strong>시간 안에</strong> 풉니다. 묶음(같은 물건 셋) 하나에 10초(1단계 30초)로 시작해 묶음 하나 몫이 단계마다 2%씩 줄고, 가린 판은 시간을 조금 더 줍니다. 묶음을 치울 때마다 몇 초 더 받습니다. \'눌러서 시작\'부터 재고, 다른 탭을 보는 동안은 멈춥니다. 시간이 다 되면 그 단계를 처음부터. 보통·전문가 단계는 따로 이어 가며, 전문가는 하던 판을 저장하지 않습니다.</dd>',
    '<dt>Expert mode</dt><dd>Solve the same boards <strong>against the clock</strong>. You start with 10 seconds per set of three (30 seconds on level 1), and the time per set drops 2% every level; hidden boards get a little extra. Every set you clear earns a few more seconds. The clock starts when you tap ‘Tap to start’ and pauses while you’re on another tab. If time runs out, you replay that level from the start. Normal and expert progress are kept separately, and expert mode doesn’t save a board in progress.</dd>',
  ],
  [
    '<dt>요령</dt><dd>빈 칸은 아껴 두세요. 같은 물건이 둘 있는 선반을 먼저 채우고, 뒷줄에 무엇이 기다리는지 보고 어느 선반을 먼저 비울지 고릅니다. 막힌 것 같으면 되돌리기로 몇 수 물러나 보세요.</dd>',
    '<dt>Tips</dt><dd>Save your free spots. Finish shelves that already hold a pair first, and check what waits in the back rows before choosing which shelf to empty. If you feel stuck, undo a few moves.</dd>',
  ],
  [
    '<dt>명예의 전당</dt><dd><strong>보통 리그와 전문가 리그</strong>가 따로입니다. 1단계부터 이어서 <strong>통과한 단계가 많을수록 위</strong>, 같으면 <strong>걸린 시간이 짧은 사람이 위</strong>입니다. 걸린 시간에는 실패하고 다시 한 시간도 들어가고, 다른 탭을 보던 시간은 빠집니다. 처음 순위에 들 때 이니셜을 한 번 남기면, 그 뒤로는 단계를 깰 때마다 같은 이니셜 기록이 저절로 바뀝니다. 링크로 건너뛴 단계는 세지 않으니, 순위에 오르려면 1단계부터 시작하세요.</dd>',
    '<dt>Hall of Fame</dt><dd><strong>Normal and expert leagues</strong> are ranked separately. <strong>The more levels you clear in a row from level 1, the higher you rank</strong>; on a tie, <strong>the shorter time wins</strong>. Time includes retries after a failed attempt, and time spent on other tabs isn’t counted. Leave your initials once when you first make the board, and after that your entry updates on its own each time you clear a level. Levels skipped through a link don’t count, so start from level 1 to get ranked.</dd>',
  ],
  [
    '<dt>자판</dt><dd>방향키 칸 고르기 · 엔터(스페이스) 집기·놓기 · Esc 내려놓기 · Z 되돌리기 · H 힌트 · M 소리</dd>',
    '<dt>Keyboard</dt><dd>Arrow keys choose a spot · Enter (Space) picks up and puts down · Esc puts it back · Z undo · H hint · M sound</dd>',
  ],

  // 알려 드립니다
  [
    '<li>판은 단계 번호로 <strong>이 브라우저에서 만듭니다.</strong> 판을 받아 오지 않습니다.</li>',
    '<li>Boards are <strong>generated in this browser</strong> from the level number. Nothing is downloaded.</li>',
  ],
  [
    '<li>지금 단계·하던 판·최고 기록·순위용 기록(단계와 걸린 시간)·모드 설정은 <strong>이 브라우저에만</strong> 남습니다(보통·전문가 따로). <strong>명예의 전당</strong>에 이니셜을 남길 때만 이니셜·기록·날짜를 순위표 서버에 저장합니다. 다시 오면 지난번 단계부터 이어서 할지, 1단계부터 다시 할지 묻습니다(1단계부터 다시 해도 최고 기록은 남습니다).</li>',
    '<li>Your level, board in progress, best record, ranking record (levels and time taken) and mode setting are saved <strong>only in this browser</strong> (normal and expert separately). Only when you leave your initials in the <strong>Hall of Fame</strong> are your initials, record and date stored on the ranking server. When you come back, you’re asked whether to continue or start over from level 1 (your best record stays either way).</li>',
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
