// 봄날 물감 퍼즐 영어 페이지 사전 (한국어 페이지: public/games/pour/index.html)
export const page = '/games/pour/'

export default [
  [
    '<meta name="description" content="90초 동안 섞인 물감을 시험관끼리 옮겨 담아 한 관에 한 색씩 모으는 퍼즐. 1단계부터 단계를 이어 풀며 점수를 모읍니다. 맨 위 색이 같은 관이나 빈 관에만 부을 수 있습니다." />',
    '<meta name="description" content="A free 90-second color sorting puzzle: pour paint between tubes until each one holds a single color, clearing levels from level 1 to score. Pour only onto a matching top color or into an empty tube." />',
  ],
  [
    '<meta property="og:description" content="90초 동안 물감을 옮겨 담아 한 관에 한 색씩. 점수로 겨루는 물감 퍼즐." />',
    '<meta property="og:description" content="Pour the paint for 90 seconds until every tube holds one color. A paint puzzle scored against the clock." />',
  ],
  [
    '<p class="lead intro"><strong>90초 동안 관을 눌러 물감을 옮겨</strong> 한 관에 한 색씩 모으세요. 1단계부터 단계를 이어 풀며 점수를 모읍니다. 같은 색 위나 빈 관에만 부을 수 있어요.</p>',
    '<p class="lead intro"><strong>Pour paint between tubes for 90 seconds</strong> until each tube holds one color. Clear levels from level 1 to score. You can only pour onto the same color or into an empty tube.</p>',
  ],
  ['id="level">1단계</span>', 'id="level">Level 1</span>'],
  ['id="moves">0번</span>', 'id="moves">0 pours</span>'],
  ['id="again">다시</button>', 'id="again">Restart</button>'],
  ['id="mode-90" aria-pressed="true">90초</button>', 'id="mode-90" aria-pressed="true">90 sec</button>'],
  ['id="mode-practice" aria-pressed="false">연습</button>', 'id="mode-practice" aria-pressed="false">Practice</button>'],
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
    '<dt>통과</dt><dd>모든 관이 <strong>한 색으로 꽉 차거나 비면</strong> 다음 단계로. 90초 모드는 색 3→5→7→9가지로 늘고, 연습은 17단계부터 12가지입니다. 같은 단계는 누구에게나 같은 판이고, 모두 풀리는 판인지 확인한 뒤 냅니다.</dd>',
    '<dt>Clearing a level</dt><dd>When every tube is <strong>full of one color or empty</strong>, you move on. The 90-second mode goes from 3 to 5, 7, then 9 colors; practice reaches 12 from level 17. A level is the same board for everyone, and every board is checked to be solvable before you get it.</dd>',
  ],
  [
    '<dt>가린 판</dt><dd>90초 모드는 4단계부터 짝수 단계, 연습은 20단계부터 짝수 단계·40단계부터 모든 단계에서 <strong>맨 위 칸만 보입니다.</strong> 위 칸을 부어 내면 그 아래 색이 드러납니다.</dd>',
    '<dt>Hidden boards</dt><dd>On even levels from 4 in the 90-second mode, and in practice on even levels from 20 and every level from 40, <strong>only the top layer is visible.</strong> Pour off the top to reveal the color underneath.</dd>',
  ],
  [
    '<dt>도움</dt><dd>90초 모드는 단계마다 <strong>되돌리기 3번 · 빈 관 하나 더 · 힌트 1번</strong>이고, 도움을 쓸 때마다 50점이 깎입니다. 연습은 되돌리기 5번 · 힌트 2번에서 시작해 단계가 오르면 줄어듭니다. 힌트는 지금 판에서 끝까지 풀리는 길의 다음 한 수를 알려 줍니다. 이미 막힌 판이면 되돌리라고 알려 주고 힌트는 줄지 않습니다.</dd>',
    '<dt>Help</dt><dd>The 90-second mode gives you <strong>3 undos · 1 extra empty tube · 1 hint</strong> per level, and each use costs 50 points. Practice starts with 5 undos and 2 hints, decreasing as levels rise. A hint shows the next move on a path that solves the board from where you are. If the board is already stuck, it tells you to undo, and the hint isn’t used up.</dd>',
  ],
  [
    '<dt>90초 모드</dt><dd>메인 모드입니다. <strong>1단계부터 전체 90초</strong> 안에 단계를 이어 풉니다. 통과하면 <strong>대기 없이 바로 다음 판</strong>으로 갑니다. 점수는 관 완성 +100점, 단계 통과 300×단계점, 도움 없이 통과하면 완벽 +100점, 붓기 −2점, 도움 −50점입니다. 시간이 끝나면 <strong>부분 진행까지</strong> 점수로 셉니다. 더 부을 곳이 없고 도움도 없으면 같은 판을 처음부터 다시 하며 시계는 계속 갑니다. \'눌러서 시작\'부터 재고, 다른 탭을 보는 동안은 멈춥니다. 여유모드에서는 시간이 35% 늘어나지만 글로벌 순위에는 오르지 않습니다.</dd>',
    '<dt>90-second mode</dt><dd>The main mode. Clear levels from <strong>level 1 within one 90-second run</strong>. Clearing a level jumps <strong>straight to the next board</strong>. Scoring: tube complete +100, level clear 300×level, perfect clear +100, each pour −2, each help −50. When time ends, <strong>partial progress still counts</strong>. If no pours and no help remain, the same board restarts while the clock keeps running. The clock starts when you tap ‘Tap to start’ and pauses on another tab. Relaxed mode adds 35% time but is not ranked globally.</dd>',
  ],
  [
    '<dt>연습 모드</dt><dd>기존 보통 모드입니다. 시간 제한 없이 단계를 이어 가며, 색은 3가지에서 12가지까지 늘어납니다. 다시 오면 지난번 단계부터 이어서 할지 묻습니다. 연습 기록은 순위에 오르지 않습니다.</dd>',
    '<dt>Practice mode</dt><dd>The former normal mode. Play through levels with no time limit, from 3 colors up to 12. When you return, you can continue from your last level. Practice is not ranked.</dd>',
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
    '<dt>명예의 전당</dt><dd><strong>90초 리그</strong> 하나입니다. 90초 점수가 높을수록 위입니다. 순위에 들면 이니셜을 남길 수 있습니다. <strong>연습 모드는 순위에서 빠지고</strong>, 여유모드 기록도 글로벌 순위에 오르지 않습니다.</dd>',
    '<dt>Hall of Fame</dt><dd>There is one <strong>90-second league</strong>. Higher scores rank higher, and you can leave your initials if you make the board. <strong>Practice is not ranked</strong>, and relaxed-mode scores do not enter the global ranking.</dd>',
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
    '<li>연습 단계·하던 판·최고 기록·90초 최고 점수·모드·무늬 설정은 <strong>이 브라우저에만</strong> 남습니다. <strong>명예의 전당</strong>에 이니셜을 남길 때만 이니셜·점수·날짜를 순위표 서버에 저장합니다. 연습으로 다시 오면 지난번 단계부터 이어서 할지, 1단계부터 다시 할지 묻습니다(1단계부터 다시 해도 최고 기록은 남습니다).</li>',
    '<li>Your practice level, board in progress, best record, best 90-second score, mode and pattern setting are saved <strong>only in this browser</strong>. Only when you leave your initials in the <strong>Hall of Fame</strong> are your initials, score and date stored on the ranking server. When you return to practice, you’re asked whether to continue or start over from level 1 (your best record stays either way).</li>',
  ],
  [
    '<li>연습에서 단계를 통과하고 \'기록 공유\'를 누르면 기록 이미지를 <strong>이 브라우저에서 만들어</strong> 고르신 앱(인스타그램·틱톡·스레드 등)으로 바로 보냅니다. 봄날웍스 서버로는 보내지 않습니다.</li>',
    '<li>When you clear a practice level and tap ‘Share result’, the image is <strong>made in this browser</strong> and goes straight to the app you pick (Instagram, TikTok, Threads and so on). Nothing is sent to Bomnal Works’ servers.</li>',
  ],
  [
    '<li>방문 통계를 보려고 Google 애널리틱스 쿠키를 씁니다. 시작·통과했다는 사실만 집계하며 <strong>단계나 조작은 보내지 않습니다.</strong></li>',
    '<li>We use Google Analytics cookies to count visits. Only the fact that you started or cleared a level is counted; <strong>your level and moves are not sent.</strong></li>',
  ],
]
