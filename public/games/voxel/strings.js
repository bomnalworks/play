// 봄날 복셀 슬래셔 화면 글자 사전 - 한국어 원문이 열쇠다 (쓰는 법은 js/lang.js)

export const en = {
  '봄날 복셀 슬래셔': 'Bomnal Voxel Slasher',
  '3D 그림 도구를 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.': 'The 3D graphics library didn’t load. Check your connection and refresh the page.',
  '이 브라우저에서는 3D 그림을 그릴 수 없어요. 다른 브라우저나 기기로 열어 주세요.': 'This browser can’t draw 3D graphics. Try another browser or device.',

  // 난이도 (logic.js 이름표)
  '쉬움': 'Easy',
  '보통': 'Normal',
  '어려움': 'Hard',

  // 강화 모듈 (logic.js 이름표)
  '에너지 검 길이 확장': 'Longer Energy Sword',
  '검의 길이와 공격 범위가 25% 늘어납니다.': 'Your sword and its reach grow by 25%.',
  '불꽃 검 점화': 'Flame Sword',
  '검이 붉은 불꽃으로 바뀌어 맞은 로봇이 잠시 뒤 타서 부서집니다.': 'Your blade bursts into flame. Robots you hit burn up a moment later.',
  '부스터 과부하': 'Booster Overdrive',
  '대시를 더 자주 쓸 수 있고, 최대 에너지와 회복 속도가 늘어납니다.': 'Dash more often, with more energy that refills faster.',
  '클론 백업 추가': 'Extra Clone',
  '목숨(클론)이 1 늘고, 잘린 부위도 모두 고쳐집니다.': 'One more life (clone), and any lost parts are rebuilt.',
  '에너지 활 해금': 'Unlock Energy Bow',
  '멀리 있는 로봇에게 에너지 화살을 쏠 수 있습니다. 앞쪽 로봇을 저절로 겨눕니다.': 'Shoot energy arrows at robots far away. It aims at the robot in front of you on its own.',
  '에너지 활 강화': 'Faster Energy Bow',
  '화살을 더 빨리 이어서 쏠 수 있습니다.': 'Fire arrows in quicker succession.',
  '아머 복셀 재생': 'Armor Regrowth',
  '잘려 나간 내 로봇의 부위를 모두 바로 고칩니다.': 'Instantly rebuilds every part your robot has lost.',

  // 해설자
  '첫 로봇을 두 동강 냈습니다! 멋진 솜씨군요!': 'The first robot is cut in two! What a move!',
  '와우! 복셀 파편이 사방으로 튀는군요!': 'Wow! Voxel bits everywhere!',
  '아레나가 고철 조각으로 가득 차고 있습니다!': 'The arena is filling up with scrap!',
  '완벽한 절단입니다! 관중들이 열광합니다!': 'A perfect cut! The crowd goes wild!',
  '저 로봇의 수리비는 꽤 많이 나오겠군요.': 'That robot’s repair bill is going to be huge.',
  '조심하세요! 멀리서 쏘는 궁수 로봇이 나왔습니다!': 'Watch out! An archer robot that shoots from afar is here!',
  '커다란 해머 로봇이 아레나에 들어왔습니다!': 'A giant hammer robot has entered the arena!',
  '{n}웨이브 시작! 더 많은 로봇이 몰려옵니다!': 'Wave {n}! More robots are coming!',
  '90초 시작! 웨이브를 이어 가며 로봇을 해체하세요!': '90 seconds, go! Take apart robots wave after wave!',
  '[{d}] {n}웨이브 개막! 살아남아 모든 로봇을 해체하세요!': '[{d}] Wave {n} begins! Survive and take every robot apart!',
  '클론 파괴! 남은 백업 클론 {n}기 투입!': ({ n }) => `Clone destroyed! Sending in a backup (${n} left)!`,
  '{n}웨이브 클리어! +{b}점': 'Wave {n} cleared! +{b} pts',
  '{n}웨이브 클리어! 강화할 모듈을 고르세요!': 'Wave {n} cleared! Pick an upgrade!',
  '앗 뜨거! 용암에서 아슬아슬하게 튕겨 나왔습니다!': 'Ouch, hot! Bounced out of the lava just in time!',
  '해설자: 정말 처참하군요! 하지만 훌륭한 복셀 쇼였습니다!': 'Commentator: What a wreck! But what a voxel show!',

  // 진행
  '{n}웨이브': 'Wave {n}',
  '{n}웨이브 시작': 'Wave {n} begins',
  '{n}웨이브 클리어!': 'Wave {n} cleared!',
  '강화 모듈을 하나 고르세요': 'Pick one upgrade',
  '남은 로봇 {left} · 처치 {k} · 절단 {p}': 'Robots left {left} · KOs {k} · Cuts {p}',
  '남은 클론 {n}': 'Clones left {n}',
  '시점: 위에서': 'View: above',
  '시점: 뒤에서': 'View: behind',
  '활은 웨이브를 깨고 강화에서 얻을 수 있어요': 'Clear a wave and pick the bow upgrade to get it',
  '시작! {s}초 동안 웨이브를 이어 가며 점수를 모으세요': 'Go! Clear waves for {s} seconds and collect points',
  '90초 게임. 아레나 입장을 누르면 시작': '90-second game. Press Enter the arena to start',
  '연습 모드. 난이도를 고르고 아레나 입장을 누르세요': 'Practice mode. Pick a difficulty and press Enter the arena',
  '90초 동안 웨이브를 이어 가며 로봇을 베어 점수를 모으세요. 90초 리그는 보통 난이도로 겨룹니다.':
    'Slice robots wave after wave for 90 seconds and collect points. The 90-second league is played on Normal.',
  '시간 제한 없이 웨이브를 이어 갑니다. 웨이브를 깰 때마다 그 자리가 이 브라우저에 남아요.':
    'No time limit. Each wave you clear is saved in this browser so you can pick up from there.',

  // 끝
  '클론이 모두 파괴되었습니다': 'All clones destroyed',
  '클론이 모두 파괴되었습니다. {n}웨이브까지 갔어요': 'All clones destroyed. You reached wave {n}',
  '90초 끝!': 'Time’s up!',
  '90초 끝! {score}점, {n}웨이브까지 갔어요': 'Time’s up! {score} points, reached wave {n}',
  '{n}점': '{n} pts',
  '이 브라우저 최고 {n}점': 'Best in this browser: {n} pts',
  '{d} 최고 {n}웨이브 클리어': '{d} best: wave {n} cleared',
  '한 번 더': 'Play again',
  '다시 도전': 'Try again',
  '{n}웨이브부터 다시': 'Again from wave {n}',
  '여유모드': 'Relaxed mode',
  '90초 · {n}웨이브 · 처치 {k}': '90 seconds · Wave {n} · {k} KOs',
  '{n}웨이브 도달': 'Reached wave {n}',
  '{d} · 처치 {k} · 절단 {p}': '{d} · {k} KOs · {p} cuts',

  // 이어 하기 (연습)
  '지난번 {d} {n}웨이브까지 했어요': 'Last time you reached wave {n} on {d}',
  '지금까지 최고 {n}웨이브 클리어': 'Best so far: wave {n} cleared',
  '{n}웨이브부터 이어서': 'Continue from wave {n}',
  '지난번 {n}웨이브까지 했어요. 이어서 할지, 1웨이브부터 다시 할지 고르세요': 'Last time you reached wave {n}. Continue, or start again from wave 1',
  '1웨이브부터 다시 합니다. 아레나 입장을 누르세요': 'Starting again from wave 1. Press Enter the arena',
}
