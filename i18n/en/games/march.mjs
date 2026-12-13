// 봄날 숫자 행진 영어 페이지 사전 (한국어 페이지: public/games/march/index.html)
export const page = '/games/march/'

export default [
  [
    '<meta name="description" content="병사 부대가 앞으로 걸으며 총을 쏘고, 더하기·빼기·곱하기·나누기 문 가운데 하나를 골라 지나는 숫자 행진 게임. 중간 보스와 통을 넘고 끝에서 대장 성을 무너뜨리면 통과. 1분 30초가 지나면 운 구간." />',
    '<meta name="description" content="A free number march game: your soldier squad marches forward firing, and you steer it through plus, minus, times and divide gates. Get past mid-bosses and barrels, then bring down the castle at the end. Runs past 1:30 enter a luck zone." />',
  ],
  [
    '<meta property="og:description" content="좌우로 끌어 숫자 문을 고르고, 불린 병사로 대장 성을 무너뜨리세요." />',
    '<meta property="og:description" content="Drag left or right to pick number gates, then bring down the castle with your squad." />',
  ],
  [
    '<p class="lead intro">병사들이 앞으로 걸으며 총을 쏩니다. <strong>손가락을 좌우로 끌어</strong> 더하기·빼기·곱하기·나누기 문 가운데 하나를 지나 병사를 불리고, 끝에서 <strong>대장 성</strong>을 무너뜨리면 통과.</p>',
    '<p class="lead intro">Your soldiers march forward and fire on their own. <strong>Drag left or right</strong> to pass through plus, minus, times or divide gates and grow your squad, then bring down <strong>the castle</strong> at the end to clear the level.</p>',
  ],
  [
    'id="level">1단계</span>',
    'id="level">Level 1</span>',
  ],
  [
    'id="count">병사 4</span>',
    'id="count">Soldiers 4</span>',
  ],
  [
    'id="again">다시</button>',
    'id="again">Retry</button>',
  ],
  [
    'aria-label="봄날 숫자 행진 게임 화면. 좌우로 끌어서 지나갈 문을 고릅니다. 자판으로는 왼쪽·오른쪽 방향키로 움직입니다."',
    'aria-label="Bomnal Number March game screen. Drag left or right to choose a gate. On a keyboard, use the left and right arrow keys."',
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
    '<dt>움직이기</dt><dd>부대는 저절로 앞으로 걷고 총을 쏩니다. <strong>화면을 누른 채 좌우로 끌면</strong> 부대가 옆으로 움직여요. 손가락을 어디에 대든 끈 만큼만 움직입니다.</dd>',
    '<dt>Moving</dt><dd>Your squad walks forward and fires by itself. <strong>Press and drag left or right</strong> to move it sideways. Wherever you put your finger, the squad moves only as far as you drag.</dd>',
  ],
  [
    '<dt>숫자 문</dt><dd>문은 두 칸이나 세 칸으로 나뉘어 있고, <strong>지나간 칸의 셈</strong>이 병사 수에 걸립니다. 초록 문(+ ×)은 늘리고 붉은 문(− ÷)은 줄여요. 나누기는 나머지를 버립니다. 병사가 0이 되면 끝.</dd>',
    '<dt>Number gates</dt><dd>Each gate is split into two or three lanes, and <strong>the math on the lane you pass</strong> applies to your squad. Green gates (+ ×) add soldiers and red gates (− ÷) take them away. Division drops the remainder. At 0 soldiers, the run ends.</dd>',
  ],
  [
    '<dt>뒤집기</dt><dd><strong>− 문은 쏠 수 있습니다.</strong> 그 칸에 일찍 서서 쏘면 숫자가 줄고, 0을 넘기면 <strong>+로 뒤집혀</strong> 맞힌 만큼 커져요. 통도 다 깎고 더 맞히면 그만큼 병사가 늘어납니다.</dd>',
    '<dt>Flipping</dt><dd><strong>You can shoot − gates.</strong> Stand in that lane early and the number shrinks; push it past 0 and it <strong>flips to +</strong>, growing with every hit. Barrels work the same way: shoot past zero and the extra joins your squad.</dd>',
  ],
  [
    '<dt>함정 문</dt><dd>겉보기에 큰 숫자가 늘 이득은 아닙니다. 병사 10명일 때 <strong>×2보다 +15가 낫고</strong>, 30명일 때는 반대예요. 둘 다 줄이는 문에서는 <strong>덜 잃는 쪽</strong>을 고르세요.</dd>',
    '<dt>Trap gates</dt><dd>The bigger-looking number isn’t always better. With 10 soldiers, <strong>+15 beats ×2</strong>; with 30, it’s the other way round. When both lanes cost you, pick <strong>the one that loses less</strong>.</dd>',
  ],
  [
    '<dt>통</dt><dd>3단계부터 좋은 문 앞에 <strong>숫자가 적힌 통</strong>이 서 있기도 합니다. 그 칸에 미리 서 있으면 쏴서 숫자를 깎고, 다 못 깎은 만큼 병사가 줄어요. 문 바로 앞에서 비껴 들어가도 통은 맞습니다.</dd>',
    '<dt>Barrels</dt><dd>From level 3, a <strong>numbered barrel</strong> may guard a good lane. Stand in that lane early and your fire wears the number down; whatever is left comes off your squad. Slipping in at the last moment still hits the barrel.</dd>',
  ],
  [
    '<dt>중간 보스</dt><dd>길을 막는 큰 괴물입니다. 다가가는 동안 쏜 만큼 숫자가 줄고, 부딪칠 때 <strong>남은 숫자보다 병사가 많으면 하나도 안 잃고 이겨요.</strong> 같거나 적으면 집니다. 숫자는 그때까지 가장 잘 골라 온 병사 수보다 조금 적어서, 문을 잘 골라 와야 넘을 수 있어요.</dd>',
    '<dt>Mid-bosses</dt><dd>A big monster blocks the road. Your fire wears its number down as you approach, and if <strong>you have more soldiers than the number left, you win without losing any.</strong> Equal or fewer, and you lose. The number sits just below the best squad you could have by then, so only good gate choices get you past.</dd>',
  ],
  [
    '<dt>대장 성</dt><dd>길 끝의 대장 성 체력은 <strong>처음부터 화면 위에 보입니다.</strong> 다가가며 쏜 만큼 깎이고, 남은 체력보다 병사가 많으면 통과. 단계가 오를수록 길이 길어지고(20초 → 1분 55초) 문 숫자가 빡빡해집니다.</dd>',
    '<dt>The castle</dt><dd>The castle’s HP at the end of the road <strong>shows at the top from the start.</strong> Your fire wears it down as you approach, and you clear the level if you have more soldiers than the HP left. Higher levels bring longer roads (20 seconds up to 1:55) and tighter numbers.</dd>',
  ],
  [
    '<dt>운 구간</dt><dd>걸은 지 <strong>1분 30초</strong>가 넘는 긴 판은 뒤쪽이 운 구간입니다. 문 숫자가 <strong>폭(+5~19)으로만</strong> 보이고, 무엇이 나올지 모르는 <strong>? 문</strong>, 숫자가 폭으로만 보이는 중간 보스, 체력이 폭으로만 보이는 대장 성이 나와요. 가장 잘 골라도 운이 없으면 질 수 있습니다.</dd>',
    '<dt>Luck zone</dt><dd>On long runs, everything past <strong>1:30</strong> is a luck zone. Gate numbers show <strong>only as ranges (+5~19)</strong>, and you’ll meet <strong>? gates</strong> that could be anything, mid-bosses whose number shows only as a range, and a castle whose HP shows only as a range. Even the best choices can lose without some luck.</dd>',
  ],
  [
    '<dt>전문가 모드</dt><dd>같은 길을 <strong>1.35배 빨리</strong> 걷고, 문 숫자와 통·중간 보스 숫자는 <strong>가까이 와야</strong> 보입니다. 걸린 시간을 잽니다. 보통·전문가 단계는 따로 이어 갑니다.</dd>',
    '<dt>Expert mode</dt><dd>March the same roads <strong>1.35 times faster</strong>, and gate numbers, barrels and mid-boss numbers show <strong>only up close</strong>. Your time is measured. Normal and expert progress are kept separately.</dd>',
  ],
  [
    '<dt>명예의 전당</dt><dd><strong>보통 리그와 전문가 리그</strong>가 따로입니다. 1단계부터 이어서 <strong>통과한 단계가 많을수록 위</strong>, 같으면 <strong>걸린 시간이 짧은 사람이 위</strong>입니다. 걸린 시간에는 실패하고 다시 한 시간도 들어가고, 다른 탭을 보던 시간은 빠집니다. 처음 순위에 들 때 이니셜을 한 번 남기면, 그 뒤로는 단계를 깰 때마다 같은 이니셜 기록이 저절로 바뀝니다. 링크로 건너뛴 단계는 세지 않습니다.</dd>',
    '<dt>Hall of Fame</dt><dd><strong>Normal and expert leagues</strong> are ranked separately. <strong>The more levels you clear in a row from level 1, the higher you rank</strong>; on a tie, <strong>the shorter time wins</strong>. Time includes retries after a failed attempt, and time spent on other tabs isn’t counted. Leave your initials once when you first make the board, and after that your entry updates on its own each time you clear a level. Levels skipped through a link don’t count.</dd>',
  ],
  [
    '<dt>자판</dt><dd>← → (A D) 움직이기 · 엔터(스페이스) 출발·다음 · M 소리</dd>',
    '<dt>Keyboard</dt><dd>← → (A D) move · Enter (Space) march or next · M sound</dd>',
  ],
  [
    '<li>길은 단계 번호로 <strong>이 브라우저에서 만듭니다.</strong> 같은 단계는 누구에게나 같은 길이고, 운 구간의 숫자만 판마다 달라집니다.</li>',
    '<li>Roads are <strong>generated in this browser</strong> from the level number. A level is the same road for everyone; only the numbers in the luck zone change from run to run.</li>',
  ],
  [
    '<li>지금 단계·최고 기록·순위용 기록(단계와 걸린 시간)·모드는 <strong>이 브라우저에만</strong> 남습니다(보통·전문가 따로). <strong>명예의 전당</strong>에 이니셜을 남길 때만 이니셜·기록·날짜를 순위표 서버에 저장합니다. 다시 오면 지난번 단계부터 이어서 할지, 1단계부터 다시 할지 묻습니다(1단계부터 다시 해도 최고 기록은 남습니다).</li>',
    '<li>Your level, best record, ranking record (levels and time taken) and mode are saved <strong>only in this browser</strong> (normal and expert separately). Only when you leave your initials in the <strong>Hall of Fame</strong> are your initials, record and date stored on the ranking server. When you come back, you’re asked whether to continue or start over from level 1 (your best record stays either way).</li>',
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
