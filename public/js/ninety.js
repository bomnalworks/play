// 90초 게임 공통 부품 - 모든 게임이 같은 카운트다운·막대를 쓴다 (2026-12-17 90초 통일).
//
// 규칙: 한 판 최대 90초. 단계 통과 시 자동 진행하고, 시간 보너스는 점수 보너스로 바꿔 총 90초 상한을 지킨다.
// 점수는 부분 진행까지 세는 포인트제, 시작은 항상 1단계부터(시드 고정판이라 전원 동일 조건).
// 순위표는 scores-rules.js 의 '90s' 판 (단위 '점'). 여유모드는 순위 제외 - 기존 정책 유지.
//
// 지금 몇 시인지(now)는 부르는 쪽이 넘긴다 (timer.js 와 같은 방식 - 검사할 수 있게).
// 화면 막대는 mountNinetyBar 가 그린다. 글자(점수 단위 등)는 부르는 쪽이 넘긴다.

export const NINETY_MS = 90_000
export const LOW_MS = 10_000 // 이 아래로 남으면 막대가 테라코타로 바뀐다

/** 90초 카운트다운 상태. durationMs 를 바꾸면 연습용 짧은 판도 만들 수 있다 */
export const createNinety = (durationMs = NINETY_MS) => ({
  durationMs,
  base: 0, // 멈춰 있는 동안 쌓인 지난 시간
  startedAt: null,
  finished: false,
})

export function startNinety(n, now) {
  if (!n.finished && n.startedAt === null) n.startedAt = now
  return n
}

export function pauseNinety(n, now) {
  if (n.startedAt !== null) {
    n.base += now - n.startedAt
    n.startedAt = null
  }
  return n
}

export const elapsedMs = (n, now) => n.base + (n.startedAt === null ? 0 : now - n.startedAt)
export const remainingMs = (n, now) => Math.max(0, n.durationMs - elapsedMs(n, now))
export const isExpired = (n, now) => remainingMs(n, now) <= 0
export const isLow = (n, now) => remainingMs(n, now) <= LOW_MS
/** 막대 채움 비율 0~1 */
export const fractionLeft = (n, now) => (n.durationMs > 0 ? remainingMs(n, now) / n.durationMs : 0)

/** 남은 시간을 초 단위 올림으로 (90.0초 → 90, 89.2초 → 90, 0.1초 → 1) */
export const remainingSec = (n, now) => Math.ceil(remainingMs(n, now) / 1000)

/**
 * 공통 막대를 el 안에 그리고, update(now, scoreText) 로 갱신한다.
 * scoreText 는 이미 번역·서식이 끝난 글자 (예: '1,230점'). 비우면 점수 칸을 감춘다.
 * 반환: { update, el } - 게임 쪽 rAF/틱에서 update 를 부르면 된다.
 */
export function mountNinetyBar(el, { scoreText = '' } = {}) {
  el.classList.add('ninety')
  el.innerHTML =
    '<span class="ninety-time" aria-hidden="true"></span>' +
    '<span class="ninety-track"><span class="ninety-fill"></span></span>' +
    '<span class="ninety-score"></span>'
  const timeEl = el.querySelector('.ninety-time')
  const fillEl = el.querySelector('.ninety-fill')
  const scoreEl = el.querySelector('.ninety-score')
  scoreEl.textContent = scoreText
  scoreEl.hidden = !scoreText
  return {
    el,
    update(n, now, nextScoreText) {
      timeEl.textContent = `${remainingSec(n, now)}s`
      fillEl.style.width = `${Math.round(fractionLeft(n, now) * 1000) / 10}%`
      el.classList.toggle('low', isLow(n, now))
      if (nextScoreText !== undefined) {
        scoreEl.textContent = nextScoreText
        scoreEl.hidden = !nextScoreText
      }
    },
  }
}
