// 봄날 주차장 영어 페이지 사전 (한국어 페이지: public/games/parking/index.html)
export const page = '/games/parking/'

export default [
  [
    '<meta name="description" content="90초 동안 줄 맨 앞 차를 눌러 같은 색 주차 칸에 넣는 퍼즐. 1단계부터 단계를 이어 풀며 점수를 모읍니다. 맞는 칸이 없으면 임시 주차로 갑니다." />',
    '<meta name="description" content="A free 90-second car parking color puzzle: tap the front car in a lane to park it in the bay of the same color. Clear levels from level 1 and score points. No matching bay? It waits in a spot." />',
  ],
  [
    '<meta property="og:description" content="90초 동안 차를 주차해 점수를 모으는 퍼즐. 임시 주차가 꽉 차면 막혀요." />',
    '<meta property="og:description" content="Park cars for 90 seconds and score points. Fill all the waiting spots and you’re stuck." />',
  ],
  [
    '<p class="lead intro"><strong>90초 동안 줄 맨 앞 차를 누르면</strong> 같은 색 주차 칸으로 들어갑니다. 1단계부터 단계를 이어 풀며 점수를 모읍니다. 맞는 칸이 없으면 임시 주차로 가요.</p>',
    '<p class="lead intro"><strong>For 90 seconds, tap the front car in a lane</strong> and it drives into the bay of the same color. Clear levels from level 1 and score points. If there’s no matching bay, it goes to a waiting spot.</p>',
  ],
  ['id="level">1단계</span>', 'id="level">Level 1</span>'],
  ['id="left">남은 차 12</span>', 'id="left">12 left</span>'],
  ['id="again">다시</button>', 'id="again">Restart</button>'],
  ['id="mode-90" aria-pressed="true">90초</button>', 'id="mode-90" aria-pressed="true">90 sec</button>'],
  ['id="mode-practice" aria-pressed="false">연습</button>', 'id="mode-practice" aria-pressed="false">Practice</button>'],
  [
    'aria-label="봄날 주차장 게임 화면. 아래 줄의 맨 앞 차를 누르면 같은 색 칸이나 임시 주차로 갑니다. 자판으로는 숫자 1~5 로 그 줄 보내기, 좌우 방향키로 줄 고르기, 엔터로 보내기, Z 되돌리기, H 힌트."',
    'aria-label="Bomnal Parking board. Tap the front car of a lane to send it to the matching bay or a waiting spot. On a keyboard: number keys 1–5 send that lane, left and right arrows choose a lane, Enter sends, Z undoes, H gives a hint."',
  ],
  ['id="ask-title">지난번 2단계까지 했어요</p>', 'id="ask-title">Last time you reached level 2</p>'],
  ['id="ask-continue">이어서</button>', 'id="ask-continue">Continue</button>'],
  ['id="ask-restart">1단계부터 다시</button>', 'id="ask-restart">Start over from level 1</button>'],
  ['id="undo">되돌리기 3</button>', 'id="undo">Undo 3</button>'],
  ['id="add">자리 더하기 1</button>', 'id="add">Add spot 1</button>'],
  ['id="hint">힌트 1</button>', 'id="hint">Hint 1</button>'],
  ['aria-pressed="false">무늬</button>', 'aria-pressed="false">Patterns</button>'],
  ['id="vs-text">친구 기록</span>', 'id="vs-text">Friend’s record</span>'],
  ['id="vs-leave">내 단계로</button>', 'id="vs-leave">My levels</button>'],

  // 놀이 방법
  [
    '<dt>보내기</dt><dd>아래 줄마다 <strong>맨 앞 차만</strong> 누를 수 있습니다. 누르면 위에 열린 <strong>같은 색 주차 칸</strong>으로 들어가고, 맞는 칸이 없으면 가운데 <strong>임시 주차</strong>로 갑니다. 줄 어디를 눌러도 그 줄 맨 앞 차가 갑니다.</dd>',
    '<dt>Sending cars</dt><dd>In each lane below, <strong>only the front car</strong> can move. Tap it and it drives into the open <strong>bay of the same color</strong> at the top; if there isn’t one, it goes to a <strong>waiting spot</strong> in the middle. Tapping anywhere in a lane sends that lane’s front car.</dd>',
  ],
  [
    '<dt>주차 칸</dt><dd>칸 하나에 네 대가 들어갑니다. 다 차면 칸이 빠져나가고 <strong>다음 색 칸</strong>이 들어옵니다. 앞으로 올 칸 색은 \'다음\' 줄에 순서대로 모두 보입니다. 새 칸이 들어오면 임시 주차에 있던 그 색 차가 저절로 옮겨 갑니다. <strong>마지막 칸까지 들어오면</strong> 남은 차는 어떻게 눌러도 제 칸에 들어가니 저절로 주차됩니다.</dd>',
    '<dt>Bays</dt><dd>Each bay holds four cars. When it’s full it drives off and <strong>the next color’s bay</strong> takes its place. The colors of all the bays still to come are shown in order under ‘Next’. When a new bay arrives, waiting cars of that color move into it on their own. <strong>Once the last bay is in</strong>, every remaining car has a place, so they park themselves.</dd>',
  ],
  [
    '<dt>막힘</dt><dd>임시 주차가 꽉 차서 <strong>맨 앞 차들이 아무 데도 못 가면</strong> 막힌 것입니다. 되돌리기나 자리 더하기가 남았으면 그것으로 풀고, 다 썼으면 그 단계를 처음부터 합니다.</dd>',
    '<dt>Getting stuck</dt><dd>When the waiting spots are full and <strong>none of the front cars has anywhere to go</strong>, you’re stuck. Use an undo or an extra spot if you have one left; if not, you replay the level from the start.</dd>',
  ],
  [
    '<dt>통과</dt><dd>차를 <strong>모두 주차하면</strong> 다음 단계로. 90초 모드는 차 12대·3색·2줄에서 시작해 20대·5색, 28대·7색, 36대·9색으로 늘고 임시 주차는 4자리로 고정입니다. 연습은 색 3가지·2줄에서 시작해 14단계쯤 10가지·5줄이 되고, 15단계부터는 같은 색 칸이 한 번 더 오는 색이 늘어납니다. 같은 단계는 누구에게나 같은 판이고, 모두 풀리는 판입니다.</dd>',
    '<dt>Clearing a level</dt><dd><strong>Park every car</strong> to move on. In 90-second mode it grows from 12 cars, 3 colors and 2 lanes to 20 cars/5 colors, 28/7, then 36/9, always with 4 waiting spots. Practice starts with 3 colors in 2 lanes and grows to 10 colors in 5 lanes by about level 14; from level 15, more colors get a second bay. A level is the same board for everyone, and every board can be solved.</dd>',
  ],
  [
    '<dt>다 보이는 판</dt><dd>줄의 앞 세 대는 크게, 그 뒤 차는 작은 막대로 <strong>줄 끝까지 다 보입니다.</strong> 칸이 올 순서도 다 보이니, 찍지 말고 따져서 풀 수 있습니다.</dd>',
    '<dt>Nothing hidden</dt><dd>The first three cars in each lane are drawn full size and the rest as small bars, so <strong>you can see every car to the end of the lane.</strong> The order of the bays is shown too, so you can work it out instead of guessing.</dd>',
  ],
  [
    '<dt>도움</dt><dd>90초 모드는 단계마다 <strong>되돌리기 3번 · 임시 주차 한 자리 더 · 힌트 1번</strong>이고, 도움을 쓸 때마다 50점이 깎입니다. 연습은 단계마다 같은 도움으로 시작해 30단계부터 되돌리기 1번, 40단계부터 임시 주차 3자리에 자리 더하기 없음, 50단계부터 힌트 없음이 됩니다. 힌트는 지금 판에서 끝까지 풀리는 길의 다음 한 수를 알려 줍니다. 이미 막힌 판이면 알려 주고 힌트는 줄지 않습니다.</dd>',
    '<dt>Help</dt><dd>In 90-second mode each level gives you <strong>3 undos · 1 extra waiting spot · 1 hint</strong>, and each help costs 50 points. Practice starts with the same help; from level 30 you get 1 undo, from 40 only 3 waiting spots and no extra spot, and from 50 no hints. A hint shows the next move on a path that solves the board from where you are. If the board is already stuck, it tells you so, and the hint isn’t used up.</dd>',
  ],
  [
    '<dt>90초 모드</dt><dd>메인 모드입니다. <strong>1단계부터 전체 90초</strong> 안에 단계를 이어 풉니다. 통과하면 <strong>대기 없이 바로 다음 판</strong>으로 갑니다. 점수는 주차한 차 +10점, 칸 완성 +50점, 단계 통과 200×단계점, 도움 없이 통과하면 완벽 +100점, 도움 −50점입니다. 시간이 끝나면 <strong>부분 진행까지</strong> 점수로 셉니다. 막히고 도움도 없으면 같은 판을 처음부터 다시 하며 시계는 계속 갑니다. \'눌러서 시작\'부터 재고, 다른 탭을 보는 동안은 멈춥니다. 여유모드에서는 시간이 35% 늘어나지만 글로벌 순위에는 오르지 않습니다.</dd>',
    '<dt>90-second mode</dt><dd>The main mode. Clear levels from <strong>level 1 within one 90-second clock</strong>. Clearing a level moves you <strong>straight to the next board</strong>. Scoring: +10 per parked car, +50 per completed bay, 200×level for clearing, +100 perfect bonus with no help, and −50 per help. When time ends, <strong>partial progress counts</strong>. If you get stuck with no help left, the same board restarts while the clock keeps running. The clock starts when you tap to start and pauses on another tab. Relaxed mode gives 35% more time but is not ranked globally.</dd>',
  ],
  [
    '<dt>연습 모드</dt><dd>기존 보통 모드입니다. 시간 제한 없이 단계를 이어 가며, 다시 오면 지난번 단계부터 이어서 할지 묻습니다. 연습 기록은 순위에 오르지 않습니다.</dd>',
    '<dt>Practice mode</dt><dd>The former normal mode. Play through levels with no time limit; when you return, you can continue from your last level. Practice records are not ranked.</dd>',
  ],
  [
    '<dt>친구 도전</dt><dd>연습에서 통과한 뒤 \'기록 공유\'로 보내는 링크에는 <strong>단계 · 걸린 시간 · 도움 쓴 횟수</strong>가 담깁니다. 받은 사람은 링크를 열면 <strong>같은 판</strong>으로 그 기록과 겨룹니다. 도움을 덜 쓴 쪽이 이기고, 같으면 빨리 깬 쪽이 이깁니다. 시간은 첫 차를 누른 때부터 잽니다. 도전 판은 내 단계에 저장되지 않습니다.</dd>',
    '<dt>Friend challenge</dt><dd>When you clear a practice level, the link you send with ‘Share’ carries <strong>the level, your time and how many helps you used</strong>. Whoever opens it plays <strong>the same board</strong> against your record. Fewer helps wins; if that’s a tie, the faster time wins. The clock starts at the first car you tap. Challenge boards don’t change your own level progress.</dd>',
  ],
  [
    '<dt>무늬</dt><dd>색이 헷갈리면 \'무늬\'를 켜세요. 색마다 다른 모양이 차 지붕에 찍힙니다.</dd>',
    '<dt>Patterns</dt><dd>If colors are hard to tell apart, turn on ‘Patterns’. Each color gets its own symbol on the car roof.</dd>',
  ],
  [
    '<dt>명예의 전당</dt><dd><strong>90초 리그</strong> 하나입니다. 90초 점수가 높을수록 위입니다. 순위에 들면 이니셜을 남길 수 있습니다. <strong>연습 모드와 친구 도전은 순위에서 빠지고</strong>, 여유모드 기록도 글로벌 순위에 오르지 않습니다.</dd>',
    '<dt>Hall of fame</dt><dd>There is one <strong>90-second league</strong>. Higher scores rank higher, and you can leave initials if you place. <strong>Practice mode and friend challenges are not ranked</strong>, and relaxed-mode records do not enter the global ranking.</dd>',
  ],
  [
    '<dt>요령</dt><dd>누르기 전에 줄 뒤쪽까지 보세요. 맞는 색이 얕게 묻힌 줄을 무작정 파다 보면 임시 주차가 금방 찹니다. 어느 줄을 먼저 비우느냐에 따라 뒤에 나올 차가 달라지고, 임시 주차에 세운 차가 언제 빠질지(그 색 칸이 언제 오는지)도 따져야 합니다. 막히면 되돌리기로 몇 수 물러나 다른 줄부터 풀어 보세요.</dd>',
    '<dt>Tips</dt><dd>Look down the whole lane before you tap. Blindly digging into whichever lane has a matching car closest to the front fills your waiting spots fast. The lane you clear first decides which cars come up next, and you also need to think about when a waiting car will leave (when its color’s bay arrives). If you jam, undo a few moves and try another lane first.</dd>',
  ],
  [
    '<dt>자판</dt><dd>숫자 1~5 그 줄 보내기 · 좌우 방향키 줄 고르기 · 엔터(스페이스) 보내기 · Z 되돌리기 · H 힌트 · M 소리</dd>',
    '<dt>Keyboard</dt><dd>Number keys 1–5 send that lane · Left/right arrows choose a lane · Enter (Space) sends · Z undo · H hint · M sound</dd>',
  ],

  // 알려 드립니다
  [
    '<li>판은 단계 번호로 <strong>이 브라우저에서 만듭니다.</strong> 판을 받아 오지 않습니다.</li>',
    '<li>Boards are <strong>generated in this browser</strong> from the level number. Nothing is downloaded.</li>',
  ],
  [
    '<li>연습 단계·하던 판·최고 기록·90초 최고 점수·모드·무늬 설정은 <strong>이 브라우저에만</strong> 남습니다. <strong>명예의 전당</strong>에 이니셜을 남길 때만 이니셜·점수·날짜를 순위표 서버에 저장합니다. 연습으로 다시 오면 지난번 단계부터 이어서 할지, 1단계부터 다시 할지 묻습니다(1단계부터 다시 해도 최고 기록은 남습니다).</li>',
    '<li>Your practice level, board in progress, best record, best 90-second score, mode and pattern setting are saved <strong>only in this browser</strong>. Only when you leave initials in the <strong>hall of fame</strong> are your initials, score and date saved on the ranking server. When you return to practice, you’re asked whether to continue or start over from level 1 (your best record stays either way).</li>',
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
