# Bomnal Works Play (`play.bomnalworks.com`) Shell & Architecture Rules

## 1. 핵심 원칙 (관심사의 분리 & 기존 아키텍처 준수)
- 모든 게임의 코어 규칙은 `public/games/<game>/logic.js`(DOM 없는 순수 로직), 화면·입력은 `ui.js`(또는 `game.js`), 번역 사전은 `strings.js`로 분리한다.
- 사이트 공통 헤더(`<header class="top">`), 푸터(`<footer class="bm-footer">`), 다크모드(`/js/theme.js`), 한/영 다국어(`/js/lang.js`, `scripts/build-i18n.mjs`), 명예의 전당(`/js/scores.js`), 1080×1350 기록 카드 공유(`/js/share.js`)를 그대로 유지한다.
- 접근성 토글(`가+ 큰글씨`, `🐢 여유모드`), 비즈니스 퍼널 CTA(`책 / 손`), 로컬 TOP 3 랭킹 폴백은 개별 게임에 중복 구현하지 않고 반드시 `/js/shell.js`를 사용한다.

## 2. 필수 연동 규약 (`/js/shell.js`)
1. **게임 초기화**: 모든 게임 `ui.js`(또는 `game.js`)에서 `import { createShell } from '../../js/shell.js'` 후 `const shell = createShell({ gameId: '<game>' })`를 호출한다.
   - 메인 허브(`public/index.html`)는 `<script type="module" src="/js/shell.js" data-shell="hub"></script>`, 토정비결(`public/assets/app.js`)은 `createShell({ gameId: 'tojeong', easyMode: false })`를 사용한다.
   - 접근성 토글(`.bn-a11y-group`)은 기존 공통 헤더(`.top`)와 충돌하지 않도록 `<nav class="play-tabs">` 오른쪽에 자동 배치된다.
2. **큰글씨 모드 (`가+ 큰글씨`)**: `localStorage('bomnal-a11y-v1')`에 저장되며 `/js/theme.js`가 첫 페인트 전에 `html.bn-large-text`를 복원해 깜빡임을 방지한다.
3. **여유모드 (`🐢 여유모드`)**:
   - `shell.isEasy()`가 `true`일 때 실시간 게임은 속도(`speed`/`dt`)를 약 `0.7`배로, 시간 제한/턴 타이머·미리 보기 게임은 제한 시간을 약 `1.35`배로 완화한다.
   - 공정성을 위해 `shell.isEasy()`가 켜진 상태의 기록은 글로벌 명예의 전당 서버에 올리지 않고 브라우저 로컬 TOP 3에만 저장한다(`/js/scores.js` 자동 처리).
4. **비즈니스 퍼널 CTA (`놀이 → 책 / 손`)**:
   - 모든 게임은 `/js/share.js`를 통해 기록 공유 창과 게임 종료 직후 영역에 봄날웍스 `책(https://bomnalworks.com/books)` · `손(https://bomnalworks.com/work)` 전환 카드를 자동 노출한다.
   - 토정비결 등 결과 페이지에서는 결과 영역에 `mountCta(resultBox)`를 호출한다.
5. **로컬 TOP 3 랭킹 보완**:
   - 명예의 전당(`/js/scores.js`)은 서버가 오프라인이거나 응답하지 않을 때 자동으로 브라우저 로컬 TOP 3(`내 최고 기록 TOP 3`)를 표시한다.
   - 명예의 전당과 전적표(`/js/record.js`)가 없는 게임은 `createLocalBoard({ gameId })`로 내 최고 기록 TOP 3 카드를 제공한다.

## 3. 다국어(i18n) 및 검증 필수 규칙
- 공용 JS(`public/js/shell.js`, `share.js`, `scores.js` 등)의 모든 화면 문구는 `t('한국어 원문')`으로 감싸고 `public/js/strings.js`에 영문 번역을 등록한다.
- 한국어 HTML 페이지를 수정한 뒤에는 반드시 `node scripts/build-i18n.mjs` (또는 `npm run build`)를 실행해 `public/en/` 번역본을 동기화한다.
- 작업 완료 전 `node --test`로 게임 로직, 순위표 규칙, i18n 검사가 모두 통과하는지 확인한다.
