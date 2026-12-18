// 봄날 숫자 행진 영어 페이지 사전 (한국어 페이지: public/games/march/index.html)
export const page = '/games/march/'

export default [
  [
    '<meta name="description" content="90초 동안 1단계부터 단계를 이어 가는 숫자 행진 게임. 활 쏘는 병사 부대가 앞으로 걸으며 숫자 문과 통으로 수백 명까지 불어나고, 마주 오는 적 군단과 대장을 0으로 만들면 다음 단계로 갑니다." />',
    '<meta name="description" content="A free 90-second number march game: clear levels back to back from level 1. Your archer army marches forward, grows into the hundreds through number gates and barrels, and moves on once the oncoming horde and the captain are brought to 0." />',
  ],
  [
    '<meta property="og:description" content="90초 동안 숫자 문과 통으로 병사를 불리고, 적 군단과 대장을 0으로 만들어 점수로 겨루세요." />',
    '<meta property="og:description" content="Grow your army with number gates and barrels for 90 seconds, bring the horde and the captain to 0, and play for points." />',
  ],
  [
    '<p class="lead intro"><strong>90초</strong> 동안 1단계부터 단계를 이어 갑니다. 병사들이 앞으로 걸으며 활을 쏘고, <strong>손가락을 좌우로 끌어</strong> 숫자 문과 통 쪽을 골라 병사를 불립니다. 적 군단과 <strong>대장</strong>을 0으로 만들면 다음 단계로.</p>',
    '<p class="lead intro">Clear levels back to back from level 1 for <strong>90 seconds</strong>. Your soldiers march forward and shoot arrows on their own. <strong>Drag left or right</strong> to pick the side with number gates and barrels and grow your army. Bring the horde and <strong>the captain</strong> to 0 to move on.</p>',
  ],
  [
    'id="level">1단계</span>',
    'id="level">Level 1</span>',
  ],
  [
    'id="count">병사 10</span>',
    'id="count">Soldiers 10</span>',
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
    'aria-label="봄날 숫자 행진 게임 화면. 좌우로 끌어서 지나갈 길을 고릅니다. 자판으로는 왼쪽·오른쪽 방향키로 움직입니다."',
    'aria-label="Bomnal Number March game screen. Drag left or right to choose a lane. On a keyboard, use the left and right arrow keys."',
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
    '<dt>움직이기</dt><dd>부대는 저절로 앞으로 걷고 앞에 있는 것을 활로 쏩니다. <strong>화면을 누른 채 좌우로 끌면</strong> 부대가 옆으로 움직여요. 손가락을 어디에 대든 끈 만큼만 움직입니다.</dd>',
    '<dt>Moving</dt><dd>Your army walks forward and shoots arrows at whatever is ahead. <strong>Press and drag left or right</strong> to move it sideways. Wherever you put your finger, the army moves only as far as you drag.</dd>',
  ],
  [
    '<dt>갈림길</dt><dd>길이 왼쪽·오른쪽으로 갈리고, 지나간 쪽이 병사 수에 걸립니다. <strong>+1 판 줄</strong>은 지날 때마다 병사가 늘고, <strong>×2 문</strong>은 두 배가 됩니다. <strong>+ 문</strong>은 쏠수록 커지고, <strong>− 문</strong>은 쏘면 줄다가 0을 넘으면 +로 뒤집혀요.</dd>',
    '<dt>Forks</dt><dd>The road splits left and right, and the side you pass applies to your army. <strong>Rows of +1 boards</strong> add soldiers each time you pass one, and <strong>×2 gates</strong> double them. <strong>+ gates</strong> grow as you shoot them, and <strong>− gates</strong> shrink as you shoot and flip to + once they pass 0.</dd>',
  ],
  [
    '<dt>통 길</dt><dd><strong>왼쪽 통은 무기</strong>입니다. 깨면 화력이 15%씩 세져요. <strong>오른쪽 통은 병사</strong>입니다. 깨면 적힌 만큼 병사가 들어와요. 선 쪽의 통만 쏘니 어느 쪽에 설지 고르세요.</dd>',
    '<dt>Barrel rows</dt><dd><strong>Left barrels are weapons</strong>: break one and your firepower goes up 15%. <strong>Right barrels are soldiers</strong>: break one and the number on it joins your army. You only shoot the barrels on your side, so pick where to stand.</dd>',
  ],
  [
    '<dt>적 군단</dt><dd>마주 걸어옵니다. 다가오는 동안 쏜 만큼 줄고, 맞붙으면 부대가 멈춰 서서 싸웁니다. <strong>적을 0으로 만들어야</strong> 지나가고, 그 전에 병사가 0이 되면 집니다. 맞붙어 싸울 때는 적이 더 세니 멀리서 많이 쏴 둘수록 좋아요.</dd>',
    '<dt>Hordes</dt><dd>They march toward you. Your arrows thin them as they come, and when you meet, your army stops and fights. <strong>You pass only once the horde is down to 0</strong>; if your army hits 0 first, you lose. Enemies hit harder up close, so shoot as many as you can from a distance.</dd>',
  ],
  [
    '<dt>대장</dt><dd>길 끝에 호위병을 거느리고 서 있습니다. 호위병과 대장 체력을 <strong>모두 0으로 만들면</strong> 단계 통과. 단계가 오를수록 길이 길어지고 적이 단단해집니다.</dd>',
    '<dt>The captain</dt><dd>Waits at the end of the road with an escort. <strong>Bring the escort and the captain’s HP to 0</strong> to clear the level. Higher levels bring longer roads and tougher enemies.</dd>',
  ],
  [
    '<dt>90초 모드</dt><dd>메인 모드입니다. <strong>1단계부터 전체 90초</strong> 동안 단계를 연속으로 진행하고, 통과하면 바로 다음 단계로 갑니다. 전멸하면 같은 단계를 처음부터 다시 가지만 <strong>시계는 계속</strong> 갑니다. 점수는 <strong>도달 단계×1,000 + 길 진행 + 병사 수(로그) + 적 군단 200점 + 대장 500점 − 전멸 300점</strong>입니다. 시간이 끝나면 부분 진행까지 점수에 들어갑니다.</dd>',
    '<dt>90-second mode</dt><dd>The main mode. Clear levels back to back <strong>from level 1 for a total of 90 seconds</strong>; clearing one takes you straight to the next. If your army is wiped out you restart the same level, but <strong>the clock keeps running</strong>. Score is <strong>level reached × 1,000 + road progress + army size (log) + 200 per horde + 500 per captain − 300 per wipe</strong>. Partial progress counts when time runs out.</dd>',
  ],
  [
    '<dt>연습 모드</dt><dd>시간 제한 없이 단계를 이어 가며, 순위는 매기지 않습니다. 다시 오면 지난번 단계부터 이어서 할 수 있어요.</dd>',
    '<dt>Practice mode</dt><dd>Play through levels with no time limit and no ranking. When you come back, you can continue from the level you reached.</dd>',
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
    '<li>길은 단계 번호로 <strong>이 브라우저에서 만듭니다.</strong> 같은 단계는 누구에게나 같은 길입니다.</li>',
    '<li>Roads are <strong>generated in this browser</strong> from the level number. A level is the same road for everyone.</li>',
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
