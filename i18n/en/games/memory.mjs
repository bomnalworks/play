// 봄날 짝맞추기 영어 페이지 사전 (한국어 페이지: public/games/memory/index.html)
export const page = '/games/memory/'

export default [
  [
    '<meta name="description" content="뒤집힌 카드 두 장씩 열어 같은 그림을 찾는 기억력 게임. 아기자기·학생·추억 세 가지 그림, 2×2부터 6×7까지 5단계, 단계별 최고 기록." />',
    '<meta name="description" content="A free memory game: flip two cards at a time to find matching pictures. Three picture sets (Cute, Students, Retro), five stages from 2×2 to 6×7, and a best record for each stage." />',
  ],
  [
    '<meta property="og:description" content="카드 두 장씩 열어 같은 그림 찾기. 2×2부터 6×7까지 5단계." />',
    '<meta property="og:description" content="Flip two cards at a time to find the matching pictures. Five stages from 2×2 to 6×7." />',
  ],
  [
    '<p class="lead intro">카드를 두 장씩 뒤집어 <strong>같은 그림</strong>을 찾으세요. 어디에 무엇이 있었는지 기억할수록 빨리 끝납니다.</p>',
    '<p class="lead intro">Flip cards two at a time to find <strong>matching pictures</strong>. The better you remember where everything was, the faster you finish.</p>',
  ],
  ['aria-label="카드 그림 고르기"', 'aria-label="Choose a picture set"'],
  ['aria-label="단계 고르기"', 'aria-label="Choose a stage"'],
  ['id="pause">잠깐 멈춤</button>', 'id="pause">Pause</button>'],
  ['id="new">다시</button>', 'id="new">Restart</button>'],
  ['aria-label="카드 판"', 'aria-label="Card board"'],
  ['id="cover-go">눌러서 시작</button>', 'id="cover-go">Tap to start</button>'],

  // 놀이 방법
  [
    '<dt>미리 보기</dt><dd>판을 깔면 <strong>모든 카드를 3초 동안</strong> 보여 준 뒤 덮습니다. 어디에 무엇이 있는지 잘 봐 두세요.</dd>',
    '<dt>Preview</dt><dd>When a board is dealt, <strong>all the cards are shown for 3 seconds</strong> and then flipped over. Take a good look at where everything is.</dd>',
  ],
  [
    '<dt>뒤집기</dt><dd>카드를 눌러 한 장, 또 한 장 엽니다. <strong>그림이 같으면</strong> 그대로 열려 있고, 다르면 잠시 뒤 다시 덮입니다.</dd>',
    '<dt>Flipping</dt><dd>Tap one card, then another. <strong>If the pictures match</strong>, they stay face up; if not, they flip back after a moment.</dd>',
  ],
  [
    '<dt>그림</dt><dd><strong>아기자기</strong>(동물·탈것) · <strong>학생</strong>(캐릭터) · <strong>추억</strong>(옛 물건) 중에서 고릅니다. 학생 그림은 닮은 아이들이 많아 조금 더 어렵습니다.</dd>',
    '<dt>Pictures</dt><dd>Choose from <strong>Cute</strong> (animals and vehicles) · <strong>Students</strong> (characters) · <strong>Retro</strong> (old-time objects). Many of the students look alike, so that set is a little harder.</dd>',
  ],
  [
    '<dt>단계</dt><dd>1단계 2×2 (2쌍) · 2단계 3×4 (6쌍) · 3단계 4×5 (10쌍) · 4단계 5×6 (15쌍) · 5단계 6×7 (21쌍)</dd>',
    '<dt>Stages</dt><dd>Stage 1 2×2 (2 pairs) · Stage 2 3×4 (6 pairs) · Stage 3 4×5 (10 pairs) · Stage 4 5×6 (15 pairs) · Stage 5 6×7 (21 pairs)</dd>',
  ],
  [
    '<dt>시간</dt><dd>미리 보기가 끝나고 첫 카드를 뒤집을 때부터 잽니다. 단계별로 <strong>가장 빠른 시간</strong>과 <strong>가장 적게 뒤집은 횟수</strong>가 이 브라우저에 남습니다.</dd>',
    '<dt>Time</dt><dd>The timer starts when you flip your first card after the preview. For each stage, your <strong>fastest time</strong> and <strong>fewest tries</strong> are kept in this browser.</dd>',
  ],
  [
    '<dt>다 찾으면</dt><dd>폭죽이 터지고 <strong>다음 단계로 곧 넘어갑니다.</strong> 5단계를 깨면 5단계 새 판이 나옵니다. \'기록 공유\'를 누르면 기록 이미지를 인스타그램·틱톡·스레드 등에 올릴 수 있습니다(누르면 자동으로 넘어가지 않습니다).</dd>',
    '<dt>When you find them all</dt><dd>Confetti goes off and <strong>the next stage follows shortly.</strong> After stage 5 you get a new stage 5 board. Tap ‘Share result’ to post your result image to Instagram, TikTok, Threads and more (the game won’t move on while you share).</dd>',
  ],
  [
    '<dt>전문가 모드</dt><dd><strong>제한 시간 안에</strong> 다 찾습니다. 짝 하나에 5초(1단계 10초 · 3단계 50초 · 5단계 105초)에서 시작해, 전문가로 한 단계를 깰 때마다 2%씩 줄고 짝 하나에 2.5초에서 멈춥니다. \'눌러서 시작\' 뒤 3초 미리 보기가 끝나면 시계가 돕니다. 시간이 다 되면 같은 단계를 처음부터. 전문가 기록은 명예의 전당에 올리지 않고 이 브라우저에만 남습니다.</dd>',
    '<dt>Expert mode</dt><dd>Find every pair <strong>within a time limit</strong>. You start with 5 seconds per pair (10 seconds on stage 1 · 50 on stage 3 · 105 on stage 5), and every stage you clear in expert mode cuts that by 2%, down to 2.5 seconds per pair. After ‘Tap to start’, the clock runs once the 3-second preview ends. If time runs out, you replay the same stage. Expert records don’t go to the Hall of Fame; they stay in this browser.</dd>',
  ],
  [
    '<dt>요령</dt><dd>틀려도 기다릴 필요 없이 다음 카드를 누르면 바로 덮이고 넘어갑니다.</dd>',
    '<dt>Tip</dt><dd>After a miss there’s no need to wait: tap the next card and the wrong pair flips back right away.</dd>',
  ],
  ['<dt>자판</dt><dd>P 멈춤 · N 다시 · M 소리</dd>', '<dt>Keyboard</dt><dd>P pause · N restart · M sound</dd>'],

  // 알려 드립니다
  ['<li>카드는 열 때마다 <strong>이 브라우저에서 새로 섞습니다.</strong></li>', '<li>Cards are <strong>shuffled fresh in this browser</strong> every time.</li>'],
  ['<li>카드 그림은 봄날웍스가 AI(Google Gemini)의 도움을 받아 만들었습니다.</li>', '<li>The card pictures were made by Bomnal Works with help from AI (Google Gemini).</li>'],
  [
    '<li>기록과 설정(보통·전문가 기록 따로, 모드)은 <strong>이 브라우저에만</strong> 남습니다. <strong>명예의 전당</strong>에 이니셜을 남길 때만 이니셜·기록·날짜를 순위표 서버에 저장합니다.</li>',
    '<li>Your records and settings (normal and expert records kept separately, and the mode) stay <strong>only in this browser</strong>. Only when you leave your initials in the <strong>Hall of Fame</strong> are the initials, time and date stored on the leaderboard server.</li>',
  ],
  [
    '<li>방문 통계를 보려고 Google 애널리틱스 쿠키를 씁니다. 시작·완성 여부만 집계하며 <strong>기록이나 조작은 보내지 않습니다.</strong></li>',
    '<li>We use Google Analytics cookies to count visits. Only whether you started or finished a game is counted; <strong>your times and moves are not sent.</strong></li>',
  ],
]
