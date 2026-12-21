// 공용 모듈(share·record·scores·sound)의 화면 글자 사전. 한국어 원문이 열쇠다 (쓰는 법은 lang.js).
// 광고(ad.js)는 한국어 페이지에만 뜨니 여기 없다.

import { monthDay } from './lang.js'

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`

export const en = {
  // 게임 이름 (공유 카드·명예의 전당)
  '봄날 종이비행기': 'Bomnal Paper Plane',
  '봄날 너구리': 'Bomnal Raccoon',
  '봄날 블록 퍼즐': 'Bomnal Block Puzzle',
  '봄날 스도쿠': 'Bomnal Sudoku',
  '봄날 짝맞추기': 'Bomnal Memory Match',
  '봄날 화살 퍼즐': 'Bomnal Arrow Puzzle',
  '봄날 물감 퍼즐': 'Bomnal Paint Puzzle',
  '봄날 나사 풀기': 'Bomnal Screw Puzzle',
  '봄날 숫자 행진': 'Bomnal Number March',
  '봄날 복셀 슬래셔': 'Bomnal Voxel Slasher',
  '봄날 꽃밭': 'Bomnal Flower Beds',
  '봄날 뱀 게임': 'Bomnal Snake',
  '봄날 주차장': 'Bomnal Parking',
  '봄날 틱택토': 'Bomnal Tic-Tac-Toe',
  '봄날 리버시': 'Bomnal Reversi',

  // share.js - 기록 공유
  '보통': 'Normal',
  '전문가': 'Expert',
  '오늘의 판': 'Daily',
  '90초': '90 seconds',
  '연습': 'Practice',
  '봄날 운세 오락실': 'Bomnal Arcade',
  '봄날웍스 · 놀이': 'Bomnal Works · Play',
  '설치 없이 바로 한 판 · 내 기록 넘어 보기': 'No install. Just play · Beat my score',
  // 기록 카드 도발 한마디 (share.js TAUNTS)
  '덤벼 봐. 이 기록 넘을 수 있어?': 'Bring it. Can you beat this?',
  '나보다 잘하면 인정한다': 'Beat me and I’ll admit it.',
  '한 판이면 된다고? 해 봐': 'Think one try is enough? Go on.',
  '도전장 보냄. 받을 거지?': 'Challenge sent. You in?',
  '이거 넘기면 진짜 고수': 'Beat this and you’re a pro.',
  '너도 해 봐. 생각보다 어렵다': 'Your turn. It’s harder than it looks.',
  '이 구역 1등은 나!': 'Top of the board: me!',
  '최고 기록 갱신. 따라올 테면 와 봐': 'New personal best. Catch me if you can.',
  '오늘 손이 좀 풀렸다. 덤벼 봐': 'On a roll today. Bring it.',
  '내 기록 깰 사람 손?': 'Who’s going to break my record?',
  '전문가 모드다. 덤빌 사람?': 'Expert mode. Who’s in?',
  '전문가 모드로 이만큼. 따라올 수 있어?': 'This far on Expert. Can you keep up?',
  '플레이 결과 리포트': 'Play Result Report',
  '최종 기록': 'Final Record',
  '결과 카드 공유': 'Share Result Card',
  '닫기 · 계속하기': 'Close · Continue',
  '결과 리포트 · 공유': 'Result & Share',
  '내 기록 이미지': 'My result image',
  '이미지 저장': 'Save image',
  '링크 복사': 'Copy link',
  '인스타그램': 'Instagram',
  '스레드': 'Threads',
  '페이스북': 'Facebook',
  '카카오톡·기타': 'More apps',
  '앱을 누르면 공유 창이 열리고 이미지가 그대로 넘어갑니다.': 'Tap an app to open the share sheet with the image.',
  '앱을 누르면 이미지를 저장하고 그 사이트를 엽니다. 새 글에 저장한 이미지를 올려 주세요.':
    'Click an app to save the image and open that site. Then add the saved image to a new post.',
  '이미지를 길게 눌러 저장한 뒤 앱에서 올려 주세요.': 'Long-press the image to save it, then post it in the app.',
  '이미지를 길게 눌러 저장한 뒤 {app} 앱에서 올려 주세요.': 'Long-press the image to save it, then post it in {app}.',
  '자랑 글은 복사해 뒀으니 붙여넣기만 하세요.': 'The caption is copied. Just paste it.',
  '[링크 복사]로 링크를 복사해 붙여 주세요.': 'Use [Copy link] to copy the link and paste it.',
  '공유 창에서 {app} 앱을 고르세요.': 'Pick {app} in the share sheet.',
  '공유 창을 열지 못했어요. [이미지 저장]으로 저장한 뒤 앱에서 올려 주세요.': 'Couldn’t open the share sheet. Use [Save image], then post it in the app.',
  '이미지를 저장했어요.': 'Image saved.',
  '인스타그램에서 [+ 만들기]로 저장한 이미지를 올리세요.': 'On Instagram, use [+ Create] to post it.',
  '열린 스레드 글쓰기 창에 저장한 이미지를 붙여 주세요.': 'Attach it to the Threads post that just opened.',
  '페이스북에서 [사진/동영상]으로 저장한 이미지를 올리세요.': 'On Facebook, use [Photo/video] to post it.',
  '링크를 복사했어요.': 'Link copied.',

  // record.js - 내 전적
  '{n}전': ({ n }) => `${plural(n, 'game', 'games')}:`,
  '{n}승': '{n}W',
  '{n}무': '{n}D',
  '{n}패': '{n}L',
  '{n}연승 중': '{n}-win streak',
  '최고 {n}연승': 'best {n} in a row',
  '내 전적': 'My record',
  '난이도': 'Level',
  '전적': 'Record',
  '승률': 'Win rate',
  '연승': 'Streak',
  '이 브라우저에만 남습니다. 승률은 비긴 판을 빼고 셉니다. 연승은 지거나 비기거나, 판 도중에 새 판을 열면 끊깁니다.':
    'Saved only in this browser. Win rate leaves out draws. A streak ends when you lose, draw, or start a new game midway.',
  '{level} - 아직 전적이 없어요': '{level} - no games yet',

  // scores.js - 명예의 전당
  '점': ' pts',
  '{n}레벨': 'Level {n}',
  '{n}단계': 'Stage {n}',
  '{n}단계 · {time}': 'Level {n} · {time}', // 화살·물감·뱀 순위 (게임 화면이 Level 이라 맞춘다)
  '보통 리그': 'Normal league',
  '전문가 리그': 'Expert league',
  '90초 리그': '90-second league',
  '오늘의 90초 · {m}월 {d}일': ({ m, d }) => `Daily 90 · ${monthDay(m, d, 'en')}`,
  '명예의 전당': 'Hall of Fame',
  '순위에 들면 이니셜 3글자를 남길 수 있습니다. 이니셜·점수·날짜만 서버에 저장합니다.':
    'Make the top 5 and you can leave your initials. Only the initials, score and date are stored on the server.',
  '명예의 전당에 들었어요!': 'You made the Hall of Fame!',
  '이니셜 3글자 (영문·숫자)': 'Initials, up to 3 (A–Z, 0–9)',
  '안 남기기': 'Skip',
  '남기기': 'Submit',
  '영문이나 숫자 1~3글자로 넣어 주세요.': 'Enter 1 to 3 letters or digits.',
  '올리는 중…': 'Submitting…',
  '지금은 올리지 못했어요. 잠시 뒤 다시 눌러 주세요.': 'Couldn’t submit just now. Please try again in a moment.',

  // sound.js
  '소리 켜짐': 'Sound on',
  '소리 꺼짐': 'Sound off',

  // shell.js · scores.js (접근성 토글 · CTA · 로컬 TOP 3)
  '보기 및 난이도 도우미': 'View and pace controls',
  '봄날 도우미': 'Bomnal Helper',
  '큰글씨 · 여유모드 켜짐 (+35% 여유)': 'Large text & Easy pace on (+35% calmer)',
  '여유모드 켜짐 · 속도·시간 +35% 여유': 'Easy pace on · +35% gentler speed & timer',
  '큰글씨 켜짐 · 글자와 버튼 확대': 'Large text on · bigger text & buttons',
  '어린이부터 시니어까지 편하게 즐기는 맞춤 보기': 'Kid- and senior-friendly display & pace controls',
  '가+ 큰글씨': 'A+ Large text',
  '🐢 여유모드': '🐢 Easy pace',
  '배경음악 켜짐': 'BGM on',
  '배경음악 꺼짐': 'BGM off',
  '속도와 제한 시간을 약 30% 여유 있게 낮춥니다': 'Slows speed and extends timers by about 30%',
  '🐢 여유모드 켜짐 · 속도와 제한 시간이 약 30% 여유로워지며, 명예의 전당 대신 내 기기에만 기록됩니다.':
    '🐢 Easy pace is on · Speed and timers are ~30% gentler; scores are saved locally only.',
  '봄날웍스 더 보기': 'More from Bomnal Works',
  '봄날웍스': 'Bomnal Works',
  '책 · 손': 'Books · Work',
  '이 오락실처럼 직접 만든 전자책과 웹 서비스가 궁금하다면?':
    'Curious about the books and web apps made by Bomnal Works?',
  '설치 없이 바로 즐기는 웹 게임부터 1인 개발 전자책·맞춤 웹 제작까지, 봄날웍스의 다른 작업도 구경해 보세요.':
    'From no-install browser games to indie e-books and custom web builds — explore more from Bomnal Works.',
  '책 보러가기 →': 'Explore books →',
  '웹 제작 문의 →': 'Custom web work →',
  '내 최고 기록 TOP 3': 'My Top 3 Best',
  '이 브라우저에만 저장되는 내 최고 기록입니다.': 'Personal best records saved only in this browser.',
  '내 기록': 'Me',
  '여유모드': 'Easy',
}
