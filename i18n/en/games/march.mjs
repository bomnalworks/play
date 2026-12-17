// 봄날 숫자 행진 영어 페이지 사전 (한국어 페이지: public/games/march/index.html)
export const page = '/games/march/'

export default [
  [
    '<meta name="description" content="90초 동안 1단계부터 단계를 이어 가는 숫자 행진 게임. 병사 부대가 앞으로 걸으며 총을 쏘고, 더하기·빼기·곱하기·나누기 문 가운데 하나를 골라 병사를 불립니다. 중간 보스와 통을 넘고 대장 성을 무너뜨려 점수를 모으세요." />',
    '<meta name="description" content="A free 90-second number march game: clear levels back to back from level 1. Your soldier squad marches forward firing, and you steer it through plus, minus, times and divide gates to grow your numbers. Get past mid-bosses and barrels, bring down castles and score." />',
  ],
  [
    '<meta property="og:description" content="90초 동안 숫자 문을 골라 병사를 불리고, 대장 성을 무너뜨려 점수로 겨루세요." />',
    '<meta property="og:description" content="Pick number gates for 90 seconds, grow your squad, bring down castles and play for points." />',
  ],
  [
    '<p class="lead intro"><strong>90초</strong> 동안 1단계부터 단계를 이어 갑니다. 병사들이 앞으로 걸으며 총을 쏘고, <strong>손가락을 좌우로 끌어</strong> 더하기·빼기·곱하기·나누기 문 가운데 하나를 지나 병사를 불려 <strong>대장 성</strong>을 무너뜨리면 다음 단계로.</p>',
    '<p class="lead intro">Clear levels back to back from level 1 for <strong>90 seconds</strong>. Your soldiers march forward and fire on their own. <strong>Drag left or right</strong> to pass through plus, minus, times or divide gates, grow your squad and bring down <strong>the castle</strong> to move on.</p>',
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
    'id="mode-90" aria-pressed="true">90초</button>',
    'id="mode-90" aria-pressed="true">90s</button>',
  ],
  [
    'id="mode-practice" aria-pressed="false">연습</button>',
    'id="mode-practice" aria-pressed="false">Practice</button>',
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
    '<dt>90초 모드</dt><dd>메인 모드입니다. <strong>1단계부터 전체 90초</strong> 동안 단계를 연속으로 진행하고, 통과하면 바로 다음 단계로 갑니다. 전멸하면 같은 단계를 처음부터 다시 가지만 <strong>시계는 계속</strong> 갑니다. 점수는 <strong>도달 단계×1,000 + 길 진행 + 병사 수(로그) + 중간 보스 200점 + 성 함락 500점 − 전멸 300점</strong>입니다. 시간이 끝나면 부분 진행까지 점수에 들어갑니다.</dd>',
    '<dt>90-second mode</dt><dd>The main mode. Clear levels back to back <strong>from level 1 for a total of 90 seconds</strong>; clearing one takes you straight to the next. If your squad is wiped out you restart the same level, but <strong>the clock keeps running</strong>. Score is <strong>level reached × 1,000 + road progress + squad size (log) + 200 per mid-boss + 500 per castle − 300 per wipe</strong>. Partial progress counts when time runs out.</dd>',
  ],
  [
    '<dt>연습 모드</dt><dd>기존 보통 모드입니다. 시간 제한 없이 단계를 이어 가며, 순위는 매기지 않습니다. 다시 오면 지난번 단계부터 이어서 할 수 있어요.</dd>',
    '<dt>Practice mode</dt><dd>The old normal mode. Play through levels with no time limit and no ranking. When you come back, you can continue from the level you reached.</dd>',
  ],
  [
    '<dt>명예의 전당</dt><dd><strong>90초 리그</strong> 점수로 줄을 세웁니다. 90초가 끝나고 순위에 들면 이니셜을 남길 수 있고, 등록할 때마다 이니셜을 바꿀 수 있어요. 다른 탭을 보던 시간은 90초에서 빠집니다. 여유모드(+35% 시간)로 낸 점수는 글로벌 순위에 올리지 않습니다.</dd>',
    '<dt>Hall of Fame</dt><dd>Ranked by <strong>90-second league</strong> score. If you make the board when time runs out, you can leave your initials, and you can change them each time you register. Time spent on other tabs doesn’t count toward the 90 seconds. Scores set in relaxed mode (+35% time) aren’t posted to the global board.</dd>',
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
    '<li>연습 단계·최고 기록·90초 최고 점수·모드는 <strong>이 브라우저에만</strong> 남습니다. <strong>명예의 전당</strong>에 이니셜을 남길 때만 이니셜·점수·날짜를 순위표 서버에 저장합니다. 연습 모드에서는 다시 오면 지난번 단계부터 이어서 할지, 1단계부터 다시 할지 묻습니다(1단계부터 다시 해도 최고 기록은 남습니다).</li>',
    '<li>Your practice level, best records, best 90-second score and mode are saved <strong>only in this browser</strong>. Only when you leave your initials in the <strong>Hall of Fame</strong> are your initials, score and date stored on the ranking server. In practice mode, when you come back you’re asked whether to continue or start over from level 1 (your best record stays either way).</li>',
  ],
  [
    '<li>90초가 끝나거나 연습 단계를 통과하고 \'기록 공유\'를 누르면 기록 이미지를 <strong>이 브라우저에서 만들어</strong> 고르신 앱(인스타그램·틱톡·스레드 등)으로 바로 보냅니다. 봄날웍스 서버로는 보내지 않습니다.</li>',
    '<li>When the 90 seconds end, or when you clear a practice level and tap ‘Share result’, the image is <strong>made in this browser</strong> and goes straight to the app you pick (Instagram, TikTok, Threads and so on). Nothing is sent to Bomnal Works’ servers.</li>',
  ],
  [
    '<li>방문 통계를 보려고 Google 애널리틱스 쿠키를 씁니다. 시작·통과했다는 사실만 집계하며 <strong>단계나 조작은 보내지 않습니다.</strong></li>',
    '<li>We use Google Analytics cookies to count visits. Only the fact that you started or cleared a level is counted; <strong>your level and moves are not sent.</strong></li>',
  ],
]
