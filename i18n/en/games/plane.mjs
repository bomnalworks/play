// 봄날 종이비행기 영어 페이지 사전 (한국어 페이지: public/games/plane/index.html)
export const page = '/games/plane/'

export default [
  [
    '<meta name="description" content="누르면 오르고 떼면 내려가는 종이비행기로 구불구불한 동굴을 날아가는 게임. 벽과 종유석을 피해 얼마나 멀리 갈 수 있을까요." />',
    '<meta name="description" content="A free one-touch flying game: hold to climb, let go to dive, and fly a paper plane through a winding cave. Dodge the walls and stalactites. How far can you go?" />',
  ],
  [
    '<meta property="og:description" content="누르면 오르고 떼면 내려가는 종이비행기. 동굴 벽과 종유석을 피해 멀리 날아 보세요." />',
    '<meta property="og:description" content="Hold to climb, let go to dive. Fly a paper plane past the cave walls and stalactites." />',
  ],
  [
    '<p class="lead intro"><strong>누르고 있으면 오르고, 떼면 내려갑니다.</strong> 동굴 벽과 종유석에 닿지 않고 멀리 날아 보세요.</p>',
    '<p class="lead intro"><strong>Hold to climb, let go to dive.</strong> Fly as far as you can without touching the cave walls or stalactites.</p>',
  ],
  ['id="mode-expert" aria-pressed="false">전문가</button>', 'id="mode-expert" aria-pressed="false">Expert</button>'],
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
    '<dt>동굴</dt><dd>위아래 벽과 종유석에 닿으면 끝입니다. <strong>멀리 갈수록 동굴이 좁아지고 빨라집니다.</strong> 1~2분에 한 번쯤 비행기 세 대 길이만 남는 좁은 굴이 나옵니다.</dd>',
    '<dt>The cave</dt><dd>Touch the walls above or below, or a stalactite, and it’s over. <strong>The farther you go, the narrower and faster the cave gets.</strong> About once every minute or two comes a tight squeeze only three planes high.</dd>',
  ],
  [
    '<dt>요령</dt><dd>꾹 누르고 있기보다 톡톡 끊어 누르면 높이를 맞추기 쉽습니다. 종유석은 미리 보고 틈이 넓은 쪽으로 옮겨 두세요. 위아래 종유석 사이로 빠져나갈 때도 있습니다.</dd>',
    '<dt>Tips</dt><dd>Short taps make it easier to hold your height than one long press. Spot stalactites early and move toward the wider gap. Sometimes you’ll slip between ones hanging from above and rising from below.</dd>',
  ],
  ['<dt>기록</dt><dd>날아간 거리(m)가 점수입니다. 최고 기록이 이 브라우저에 남습니다.</dd>', '<dt>Score</dt><dd>Your score is the distance flown (m). Your best is saved in this browser.</dd>'],
  [
    '<dt>전문가 모드</dt><dd>판 위 \'전문가\'를 고르면 <strong>모든 게 빨라집니다</strong> - 동굴이 흐르는 빠르기도, 비행기가 오르내리는 빠르기도. 출발부터 1.1배, <strong>250m 마다 2%씩 더 빨라져</strong> 2배까지. 굴 모양은 같아서 지나갈 수 없는 굴은 없습니다. 지금 빠르기는 판 위 \'속도 ×1.10\'에 나옵니다. 최고 기록은 보통과 따로 남고, 명예의 전당은 보통 모드 기록만 받습니다.</dd>',
    '<dt>Expert mode</dt><dd>Pick ‘Expert’ above the board and <strong>everything speeds up</strong>: how fast the cave scrolls and how fast the plane climbs and dives. It starts at 1.1× and <strong>gets 2% faster every 250m</strong>, up to 2×. The cave shapes are the same, so there’s no gap you can’t get through. The current speed shows above the board as ‘Speed ×1.10’. Your best is kept separately from normal mode, and the Hall of Fame only takes normal-mode scores.</dd>',
  ],
  ['<dt>자판</dt><dd>스페이스·↑·W 날기 · M 소리</dd>', '<dt>Keyboard</dt><dd>Space · ↑ · W to fly · M sound</dd>'],

  // 알려 드립니다
  [
    '<li>동굴은 판마다 <strong>이 브라우저에서 새로 만듭니다.</strong> 매번 길이 다릅니다.</li>',
    '<li>A new cave is <strong>generated in this browser</strong> for every run, so the path is different each time.</li>',
  ],
  [
    '<li>최고 기록(보통·전문가 따로)과 모드·소리 설정은 <strong>이 브라우저에만</strong> 남습니다. <strong>명예의 전당</strong>(보통 모드)에 이니셜을 남길 때만 이니셜·기록·날짜를 순위표 서버에 저장합니다.</li>',
    '<li>Your best (normal and expert separately) and your mode and sound settings are saved <strong>only in this browser</strong>. Only when you leave your initials in the <strong>Hall of Fame</strong> (normal mode) are the initials, distance and date stored on the leaderboard server.</li>',
  ],
  [
    '<li>부딪히면 \'기록 공유\'로 거리 이미지를 만들어 인스타그램·틱톡·스레드 등에 올릴 수 있습니다. 이미지는 이 브라우저에서 만들고, 봄날웍스 서버로 보내지 않습니다.</li>',
    '<li>After a crash, ‘Share result’ makes an image of your distance that you can post to Instagram, TikTok, Threads and so on. The image is made in this browser and is not sent to Bomnal Works’ servers.</li>',
  ],
  [
    '<li>방문 통계를 보려고 Google 애널리틱스 쿠키를 씁니다. 시작·끝났다는 사실만 집계하며 <strong>기록이나 조작은 보내지 않습니다.</strong></li>',
    '<li>We use Google Analytics cookies to count visits. Only the fact that a run started or ended is counted; <strong>your distance and moves are not sent.</strong></li>',
  ],
]
