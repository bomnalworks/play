// 봄날 종이비행기 영어 페이지 사전 (한국어 페이지: public/games/plane/index.html)
export const page = '/games/plane/'

export default [
  [
    '<meta name="description" content="90초 종이비행기 게임. 누르면 오르고 떼면 내려가는 비행기로 구불구불한 동굴을 날며 점수를 모으세요. 90초를 살아남으면 완주, 동굴은 모두에게 같습니다." />',
    '<meta name="description" content="A 90-second paper plane game: hold to climb, let go to dive, and score as you fly through a winding cave. Survive 90 seconds to finish — the cave is the same for everyone." />',
  ],
  [
    '<meta property="og:description" content="90초 동안 동굴을 날아 점수를 모으는 종이비행기. 살아남으면 완주 보너스." />',
    '<meta property="og:description" content="Fly the cave for 90 seconds and score. Survive to the end for a finish bonus." />',
  ],
  [
    '<p class="lead intro"><strong>90초 동안 누르고 있으면 오르고, 떼면 내려갑니다.</strong> 동굴 벽과 종유석에 닿지 않고 날아 점수를 모으세요. 살아남으면 완주입니다.</p>',
    '<p class="lead intro"><strong>For 90 seconds, hold to climb and let go to dive.</strong> Fly without touching the cave walls or stalactites to score. Survive to the end and you finish the run.</p>',
  ],
  ['id="mode-90" aria-pressed="true">90초</button>', 'id="mode-90" aria-pressed="true">90 seconds</button>'],
  ['id="mode-practice" aria-pressed="false">연습</button>', 'id="mode-practice" aria-pressed="false">Practice</button>'],
  [
    'aria-label="봄날 종이비행기 게임 화면. 누르고 있으면 오르고 떼면 내려갑니다."',
    'aria-label="Bomnal Paper Plane game screen. Hold to climb, let go to dive."',
  ],
  ['id="start">시작</button>', 'id="start">Start</button>'],

  // 놀이 방법
  [
    '<dt>날기</dt><dd>게임 화면 <strong>아무 데나 누르고 있으면 오르고, 손을 떼면 내려갑니다.</strong> PC는 스페이스나 ↑ 키, 마우스 왼쪽 버튼을 누르고 있으면 됩니다. 처음 한 번 누르면 출발하고(떨어지며 시작), 그다음 누름부터 오릅니다.</dd>',
    '<dt>Flying</dt><dd><strong>Hold anywhere on the game screen to climb, and let go to dive.</strong> On a computer, hold Space, the ↑ key or the left mouse button. The first press launches the plane (it starts by dropping), and every press after that climbs.</dd>',
  ],
  [
    '<dt>동굴</dt><dd>위아래 벽과 종유석에 닿으면 끝입니다. <strong>멀리 갈수록 동굴이 좁아지고 빨라집니다.</strong> 비행기 세 대 길이만 남는 좁은 굴이 90초 판에 한 번은 꼭 나옵니다(연습은 1~2분에 한 번쯤).</dd>',
    '<dt>The cave</dt><dd>Touch the walls above or below, or a stalactite, and it’s over. <strong>The farther you go, the narrower and faster the cave gets.</strong> A tight squeeze only three planes high always comes once in a 90-second run (about once every minute or two in practice).</dd>',
  ],
  [
    '<dt>요령</dt><dd>꾹 누르고 있기보다 톡톡 끊어 누르면 높이를 맞추기 쉽습니다. 종유석은 미리 보고 틈이 넓은 쪽으로 옮겨 두세요. 위아래 종유석 사이로 빠져나갈 때도 있습니다.</dd>',
    '<dt>Tips</dt><dd>Short taps make it easier to hold your height than one long press. Spot stalactites early and move toward the wider gap. Sometimes you’ll slip between ones hanging from above and rising from below.</dd>',
  ],
  [
    '<dt>점수</dt><dd><strong>날아간 거리(m)</strong>에 종유석을 아슬아슬하게 지날 때마다 <strong>10점</strong>(최대 300점까지), 90초를 살아남아 <strong>완주하면 200점</strong>을 더합니다.</dd>',
    '<dt>Score</dt><dd>Your <strong>distance flown (m)</strong>, plus <strong>10 points</strong> for every stalactite you skim past (up to 300), plus <strong>200 points</strong> for surviving the full 90 seconds.</dd>',
  ],
  [
    '<dt>90초 모드</dt><dd>메인 모드입니다. <strong>출발하는 순간부터 90초</strong> 동안 날아 점수를 모읍니다. 부딪히면 그 자리에서 끝나고, <strong>90초를 살아남으면 완주</strong>로 끝납니다. 60초쯤부터 동굴이 한 번 더 빨라지고 좁아지며 종유석도 촘촘해집니다. 동굴 모양은 <strong>모두에게 같습니다</strong>. 다른 탭을 보는 동안은 시계가 멈춥니다. 여유모드에서는 시간이 35% 늘어나지만 글로벌 순위에는 오르지 않습니다.</dd>',
    '<dt>90-second mode</dt><dd>The main mode. You fly and score for <strong>90 seconds from the moment you set off</strong>. Crash and the run ends there; <strong>survive the 90 seconds and you finish</strong>. From about 60 seconds the cave speeds up and narrows once more, and stalactites come thicker. The cave is <strong>the same for everyone</strong>. The clock pauses while you look at another tab. In relaxed mode you get 35% more time, but the run doesn’t count for the global leaderboard.</dd>',
  ],
  [
    '<dt>연습 모드</dt><dd>기존 무제한 비행입니다. 시간 제한 없이 멀리 날고, 동굴은 판마다 새로 만들어집니다. 연습 기록은 순위에 오르지 않습니다.</dd>',
    '<dt>Practice mode</dt><dd>The original endless flight. Fly as far as you can with no time limit, in a cave generated fresh each run. Practice runs don’t count for the leaderboard.</dd>',
  ],
  [
    '<dt>명예의 전당</dt><dd><strong>90초 리그</strong> 하나입니다. 90초 점수가 높을수록 위입니다. 순위에 들면 이니셜을 남길 수 있습니다. <strong>연습 모드는 순위에서 빠지고</strong>, 여유모드 기록도 글로벌 순위에 오르지 않습니다.</dd>',
    '<dt>Hall of Fame</dt><dd>One <strong>90-second league</strong>: the higher your 90-second score, the higher you rank. Make the top 5 and you can leave your initials. <strong>Practice mode is excluded</strong>, and relaxed-mode runs don’t count for the global leaderboard either.</dd>',
  ],
  ['<dt>자판</dt><dd>스페이스·↑·W 날기 · M 소리</dd>', '<dt>Keyboard</dt><dd>Space · ↑ · W to fly · M sound</dd>'],

  // 알려 드립니다
  [
    '<li>90초 모드 동굴은 정해져 있어 <strong>모두에게 같은 동굴</strong>이 나옵니다. 연습 동굴은 판마다 이 브라우저에서 새로 만듭니다.</li>',
    '<li>The 90-second cave is fixed, so <strong>everyone flies the same cave</strong>. Practice caves are generated fresh in this browser for every run.</li>',
  ],
  [
    '<li>최고 기록(90초 점수·연습 거리 따로)과 모드·소리 설정은 <strong>이 브라우저에만</strong> 남습니다. <strong>명예의 전당</strong>(90초 리그)에 이니셜을 남길 때만 이니셜·점수·날짜를 순위표 서버에 저장합니다.</li>',
    '<li>Your best (90-second score and practice distance separately) and your mode and sound settings are saved <strong>only in this browser</strong>. Only when you leave your initials in the <strong>Hall of Fame</strong> (90-second league) are the initials, score and date stored on the leaderboard server.</li>',
  ],
  [
    '<li>끝나면 \'기록 공유\'로 기록 이미지를 만들어 인스타그램·틱톡·스레드 등에 올릴 수 있습니다. 이미지는 이 브라우저에서 만들고, 봄날웍스 서버로 보내지 않습니다.</li>',
    '<li>When a run ends, ‘Share result’ makes an image of your result that you can post to Instagram, TikTok, Threads and so on. The image is made in this browser and is not sent to Bomnal Works’ servers.</li>',
  ],
  [
    '<li>방문 통계를 보려고 Google 애널리틱스 쿠키를 씁니다. 시작·끝났다는 사실만 집계하며 <strong>점수나 조작은 보내지 않습니다.</strong></li>',
    '<li>We use Google Analytics cookies to count visits. Only the fact that a run started or ended is counted; <strong>your score and moves are not sent.</strong></li>',
  ],
]
