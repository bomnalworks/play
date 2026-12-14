// 공용 게임 타격감·연출 도우미 (플로팅 콤보 배지 · 보드 흔들림 · 칸 완성 반짝임)
// prefers-reduced-motion(calm) 을 존중한다.
import { calm } from './celebrate.js'

/**
 * 판(host) 위에 톡 튀어오르는 콤보·칭찬 배지를 띄운다.
 * tone: 'gold' | 'coral' | 'sage'
 */
export function popBadge(host, text, { tone = 'gold' } = {}) {
  if (!host || !text) return
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative'
  const el = document.createElement('div')
  el.className = `bn-pop-badge bn-pop-${tone}`
  el.setAttribute('aria-hidden', 'true')
  el.textContent = text
  host.appendChild(el)
  setTimeout(() => el.remove(), calm() ? 650 : 980)
}

/** 보드나 카드에 짧은 타격/오답 흔들림을 준다 */
export function shakeEl(el) {
  if (!el || calm()) return
  el.classList.remove('bn-shake')
  void el.offsetWidth
  el.classList.add('bn-shake')
  setTimeout(() => el.classList.remove('bn-shake'), 320)
}

/** 완성된 줄·상자·칸들에 순차 황금빛 반짝임 물결을 준다 */
export function flashCells(els) {
  if (!els?.length || calm()) return
  els.forEach((el, idx) => {
    if (!el) return
    setTimeout(() => {
      el.classList.remove('bn-cell-flash')
      void el.offsetWidth
      el.classList.add('bn-cell-flash')
      setTimeout(() => el.classList.remove('bn-cell-flash'), 560)
    }, idx * 28)
  })
}
