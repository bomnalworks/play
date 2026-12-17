// 봄날 짝맞추기 영어 페이지 사전 (한국어 페이지: public/games/memory/index.html)
export const page = '/games/memory/'

export default [
  [
    '<meta name="description" content="90초 짝맞추기. 1단계부터 90초 동안 카드 두 장씩 열어 같은 그림을 찾으며 단계를 이어 가고 점수를 모으세요. 아기자기·학생·추억 세 가지 그림, 카드 배치는 모두 같습니다. 명예의 전당 90초 리그. 설치·가입 없이 바로." />',
    '<meta name="description" content="90-second memory match. Start at stage 1 and flip two cards at a time to find matching pictures, carrying on through the stages and scoring points for 90 seconds. Three picture sets (Cute, Students, Retro), the same card layout for everyone, and a 90-second Hall of Fame league. No install, no sign-up." />',
  ],
  [
    '<meta property="og:description" content="90초 동안 카드 두 장씩 열어 같은 그림 찾기. 1단계부터 단계를 이어 가며 점수를 모으세요." />',
    '<meta property="og:description" content="Find matching pictures two cards at a time for 90 seconds. Start at stage 1, carry on through the stages and score points." />',
  ],
  [
    '<p class="lead intro"><strong>90초 동안</strong> 카드를 두 장씩 뒤집어 <strong>같은 그림</strong>을 찾으세요. 1단계부터 단계를 이어 가며 점수를 모읍니다.</p>',
    '<p class="lead intro">Flip cards two at a time to find <strong>matching pictures</strong> for <strong>90 seconds</strong>. Start at stage 1, carry on through the stages and score points.</p>',
  ],
  ['id="mode-90" aria-pressed="true">90초</button>', 'id="mode-90" aria-pressed="true">90 sec</button>'],
  ['id="mode-practice" aria-pressed="false">연습</button>', 'id="mode-practice" aria-pressed="false">Practice</button>'],
  ['aria-label="카드 그림 고르기"', 'aria-label="Choose a picture set"'],
  ['aria-label="단계 고르기"', 'aria-label="Choose a stage"'],
  ['id="pause">잠깐 멈춤</button>', 'id="pause">Pause</button>'],
  ['id="new">다시</button>', 'id="new">Restart</button>'],
  ['aria-label="카드 판"', 'aria-label="Card board"'],
  ['id="cover-go">눌러서 시작</button>', 'id="cover-go">Tap to start</button>'],

  // 놀이 방법
  [
    '<dt>90초 모드</dt><dd>메인 모드입니다. <strong>1단계부터 전체 90초</strong> 안에 단계를 이어 갑니다. \'눌러서 시작\'을 누르면 <strong>미리 보기부터 시계가 돌고</strong>, 단계를 깨면 잠깐 뒤 <strong>저절로 다음 단계</strong>가 깔립니다(남은 시간은 그대로 이어집니다). 5단계를 깨면 <strong>5단계를 재배열해 반복</strong>합니다. 카드 배치는 <strong>모두에게 같습니다</strong>. 다른 탭을 보는 동안은 시계가 멈춥니다.</dd>',
    '<dt>90-second mode</dt><dd>The main mode. You carry on through the stages within <strong>90 seconds in total, starting at stage 1</strong>. Tap ‘Tap to start’ and <strong>the clock runs from the preview</strong>; clear a stage and <strong>the next one is dealt automatically</strong> a moment later (your remaining time carries over). Clear stage 5 and <strong>stage 5 is reshuffled and repeated</strong>. The card layout is <strong>the same for everyone</strong>. The clock pauses while you look at another tab.</dd>',
  ],
  [
    '<dt>점수</dt><dd>짝 하나 <strong>100점</strong>, 틀리지 않고 연달아 찾으면 연속 보너스로 <strong>25점씩 더</strong>(한 짝에 최대 100점까지) 붙습니다. 단계 클리어 <strong>200×단계점</strong>, 틀리면 <strong>15점</strong>을 뺍니다. 시간이 끝나면 <strong>부분 진행까지</strong> 점수로 셉니다.</dd>',
    '<dt>Scoring</dt><dd>Each pair is <strong>100 points</strong>, and finding pairs in a row without a miss adds a streak bonus of <strong>25 more points</strong> each time (up to 100 extra on one pair). Clearing a stage scores <strong>200 × the stage number</strong>, and a miss <strong>subtracts 15 points</strong>. When time runs out, <strong>partial progress still counts</strong>.</dd>',
  ],
  [
    '<dt>미리 보기</dt><dd>판을 깔면 <strong>모든 카드를 단계마다 2~6초 동안</strong> 보여 준 뒤 덮습니다(1단계 2초 · 5단계 6초). 어디에 무엇이 있는지 잘 봐 두세요. 90초 모드에서는 미리 보기도 시계 안에 들어갑니다.</dd>',
    '<dt>Preview</dt><dd>When a board is dealt, <strong>all the cards are shown for 2–6 seconds depending on the stage</strong> (2 seconds on stage 1 · 6 seconds on stage 5) and then flipped over. Take a good look at where everything is. In 90-second mode the preview counts against the clock.</dd>',
  ],
  [
    '<dt>뒤집기</dt><dd>카드를 눌러 한 장, 또 한 장 엽니다. <strong>그림이 같으면</strong> 그대로 열려 있고, 다르면 잠시 뒤 다시 덮입니다.</dd>',
    '<dt>Flipping</dt><dd>Tap one card, then another. <strong>If the pictures match</strong>, they stay face up; if not, they flip back after a moment.</dd>',
  ],
  [
    '<dt>그림</dt><dd><strong>아기자기</strong>(동물·탈것) · <strong>학생</strong>(캐릭터) · <strong>추억</strong>(옛 물건) 중에서 고릅니다. 학생 그림은 닮은 아이들이 많아 조금 더 어렵습니다. 90초 모드에서는 그림만 바뀌고 카드 배치는 같습니다.</dd>',
    '<dt>Pictures</dt><dd>Choose from <strong>Cute</strong> (animals and vehicles) · <strong>Students</strong> (characters) · <strong>Retro</strong> (old-time objects). Many of the students look alike, so that set is a little harder. In 90-second mode only the pictures change; the card layout stays the same.</dd>',
  ],
  [
    '<dt>단계</dt><dd>1단계 2×2 (2쌍) · 2단계 3×4 (6쌍) · 3단계 4×5 (10쌍) · 4단계 5×6 (15쌍) · 5단계 6×7 (21쌍)</dd>',
    '<dt>Stages</dt><dd>Stage 1 2×2 (2 pairs) · Stage 2 3×4 (6 pairs) · Stage 3 4×5 (10 pairs) · Stage 4 5×6 (15 pairs) · Stage 5 6×7 (21 pairs)</dd>',
  ],
  [
    '<dt>연습 모드</dt><dd>기존 보통 모드입니다. 단계를 골라 <strong>시간 제한 없이</strong> 하고, 카드는 판마다 새로 섞입니다. 미리 보기가 끝나고 첫 카드를 뒤집을 때부터 재며, 단계별로 <strong>가장 빠른 시간</strong>과 <strong>가장 적게 뒤집은 횟수</strong>가 이 브라우저에 남습니다. 연습 기록은 <strong>순위에 오르지 않습니다.</strong> 다 찾으면 폭죽이 터지고 다음 단계로 곧 넘어갑니다(\'기록 공유\'를 누르면 자동으로 넘어가지 않습니다).</dd>',
    '<dt>Practice mode</dt><dd>The old normal mode. Pick a stage and play <strong>with no time limit</strong>; the cards are shuffled fresh each board. The timer starts when you flip your first card after the preview, and for each stage your <strong>fastest time</strong> and <strong>fewest tries</strong> are kept in this browser. Practice records <strong>don’t count for the leaderboard.</strong> Find them all and confetti goes off, then the next stage follows shortly (tap ‘Share result’ and it won’t move on automatically).</dd>',
  ],
  [
    '<dt>명예의 전당</dt><dd><strong>90초 리그</strong> 하나입니다. 점수가 높을수록 위이고, 순위에 들면 이니셜을 남길 수 있습니다. <strong>연습 모드는 순위에서 빠지고</strong>, 여유모드 기록도 글로벌 순위에 오르지 않습니다.</dd>',
    '<dt>Hall of Fame</dt><dd>There is one <strong>90-second league</strong>. Higher scores rank higher, and if you make the top 5 you can leave your initials. <strong>Practice mode is excluded from the rankings</strong>, and relaxed-mode records don’t go on the global leaderboard either.</dd>',
  ],
  [
    '<dt>여유모드</dt><dd>켜면 90초가 <strong>35% 늘어나고</strong> 미리 보기도 길어지지만, 그 판은 <strong>글로벌 순위에 오르지 않고</strong> 내 기기에만 기록됩니다.</dd>',
    '<dt>Relaxed mode</dt><dd>Turn it on and the 90 seconds <strong>grow by 35%</strong> and the preview gets longer, but that run <strong>doesn’t go on the global leaderboard</strong> and is recorded only on your device.</dd>',
  ],
  [
    '<dt>요령</dt><dd>틀려도 기다릴 필요 없이 다음 카드를 누르면 바로 덮이고 넘어갑니다.</dd>',
    '<dt>Tip</dt><dd>After a miss there’s no need to wait: tap the next card and the wrong pair flips back right away.</dd>',
  ],
  ['<dt>자판</dt><dd>P 멈춤 · N 다시 · M 소리</dd>', '<dt>Keyboard</dt><dd>P pause · N restart · M sound</dd>'],

  // 알려 드립니다
  [
    '<li>90초 모드 카드 배치는 정해져 있어 <strong>모두에게 같습니다.</strong> 연습 모드는 판마다 이 브라우저에서 새로 섞습니다.</li>',
    '<li>The 90-second card layout is fixed, so it is <strong>the same for everyone.</strong> Practice boards are shuffled fresh in this browser each time.</li>',
  ],
  ['<li>카드 그림은 봄날웍스가 AI(Google Gemini)의 도움을 받아 만들었습니다.</li>', '<li>The card pictures were made by Bomnal Works with help from AI (Google Gemini).</li>'],
  [
    '<li>최고 점수와 연습 기록, 모드·그림 설정은 <strong>이 브라우저에만</strong> 남습니다. <strong>명예의 전당</strong>에 이니셜을 남길 때만 이니셜·점수·날짜를 순위표 서버에 저장합니다.</li>',
    '<li>Your best score, practice records, and mode and picture settings stay <strong>only in this browser</strong>. Only when you leave your initials in the <strong>Hall of Fame</strong> are the initials, score and date stored on the leaderboard server.</li>',
  ],
  [
    '<li>방문 통계를 보려고 Google 애널리틱스 쿠키를 씁니다. 시작·완성 여부(모드 구분)만 집계하며 <strong>점수나 조작은 보내지 않습니다.</strong></li>',
    '<li>We use Google Analytics cookies to count visits. Only whether you started or finished a game (by mode) is counted; <strong>your scores and moves are not sent.</strong></li>',
  ],
]
