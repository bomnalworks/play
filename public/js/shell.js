// 봄날 운세 오락실 공통 쉘 모듈 (접근성 토글 · 비즈니스 퍼널 CTA · 로컬 TOP 3 랭킹).
// 기존 play.bomnalworks.com 헤더·다크모드·다국어(lang.js)·명예의 전당(scores.js)·기록 공유(share.js)와 함께 동작한다.
//
// 쓰는 법 (게임 ui.js / game.js):
//   import { createShell } from '../../js/shell.js'
//   const shell = createShell({ gameId: 'snake', onAccessibilityChange: (state) => { ... } })
//   shell.isEasy() // true 면 속도·제한시간 ~30% 완화
import { store, track } from './browser.js'
import { makeT } from './lang.js'
import * as dicts from './strings.js'

const t = makeT(dicts)

const A11Y_KEY = 'bomnal-a11y-v1'
const LOCAL_RANK_KEY = 'bomnal-local-rank-v1'
const LOCAL_TOP = 3

const DEFAULT_CTA = {
  booksUrl: 'https://bomnalworks.com/books',
  workUrl: 'https://bomnalworks.com/work',
}

const listeners = new Set()
let mountedBar = false

function readA11y() {
  const raw = store.read(A11Y_KEY, null)
  return {
    largeText: Boolean(raw?.largeText),
    easyMode: Boolean(raw?.easyMode),
  }
}

let a11yState = readA11y()

function writeA11y(next) {
  a11yState = { largeText: Boolean(next.largeText), easyMode: Boolean(next.easyMode) }
  store.write(A11Y_KEY, a11yState)
  applyA11yClasses()
  for (const fn of listeners) {
    try {
      fn({ ...a11yState })
    } catch {
      /* 개별 콜백 오류가 다른 UI를 막지 않게 */
    }
  }
}

function applyA11yClasses() {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('bn-large-text', a11yState.largeText)
  document.documentElement.classList.toggle('bn-easy-mode', a11yState.easyMode)
  const textBtn = document.getElementById('bn-toggle-text')
  if (textBtn) {
    textBtn.classList.toggle('active', a11yState.largeText)
    textBtn.setAttribute('aria-pressed', String(a11yState.largeText))
  }
  const easyBtn = document.getElementById('bn-toggle-easy')
  if (easyBtn) {
    easyBtn.classList.toggle('active', a11yState.easyMode)
    easyBtn.setAttribute('aria-pressed', String(a11yState.easyMode))
  }
  const badge = document.getElementById('bn-easy-banner')
  if (badge) badge.hidden = !a11yState.easyMode
}

export const isLargeText = () => a11yState.largeText
export const isEasyMode = () => a11yState.easyMode
export const getAccessibility = () => ({ ...a11yState })

/**
 * 상단 .play-tabs 오른쪽에 접근성 토글(가+ 큰글씨, 🐢 여유모드)을 붙인다.
 * 기존 3개 사이트 공통 헤더(.top)와 겹치지 않도록 본문 상단 놀이 탭 안에 자연스럽게 배치한다.
 */
function mountA11yControls({ easyMode = true } = {}) {
  if (typeof document === 'undefined') return
  const existing = document.getElementById('bn-a11y-group')
  if (existing) {
    const easyBtn = document.getElementById('bn-toggle-easy')
    if (easyBtn) easyBtn.hidden = !easyMode
    applyA11yClasses()
    return
  }

  const host = document.querySelector('.play-tabs') || document.querySelector('main.wrap')
  if (!host) return

  const group = document.createElement('div')
  group.className = 'bn-a11y-group'
  group.id = 'bn-a11y-group'
  group.setAttribute('role', 'group')
  group.setAttribute('aria-label', t('보기 및 난이도 도우미'))

  const textBtn = document.createElement('button')
  textBtn.type = 'button'
  textBtn.className = 'bn-btn-pill'
  textBtn.id = 'bn-toggle-text'
  textBtn.textContent = t('가+ 큰글씨')
  textBtn.setAttribute('aria-pressed', String(a11yState.largeText))
  textBtn.addEventListener('click', () => {
    const next = !a11yState.largeText
    track(next ? 'a11y_large_on' : 'a11y_large_off')
    writeA11y({ ...a11yState, largeText: next })
  })
  group.appendChild(textBtn)

  if (easyMode) {
    const easyBtn = document.createElement('button')
    easyBtn.type = 'button'
    easyBtn.className = 'bn-btn-pill'
    easyBtn.id = 'bn-toggle-easy'
    easyBtn.textContent = t('🐢 여유모드')
    easyBtn.title = t('속도와 제한 시간을 약 30% 여유 있게 낮춥니다')
    easyBtn.setAttribute('aria-pressed', String(a11yState.easyMode))
    easyBtn.addEventListener('click', () => {
      const next = !a11yState.easyMode
      track(next ? 'a11y_easy_on' : 'a11y_easy_off')
      writeA11y({ ...a11yState, easyMode: next })
    })
    group.appendChild(easyBtn)
  }

  host.appendChild(group)

  // 게임 페이지에서 여유모드가 켜져 있을 때 한 줄 안내 (명예의 전당 공정성 안내 포함)
  if (easyMode) {
    const playBox = document.querySelector('.play')
    if (playBox && !document.getElementById('bn-easy-banner')) {
      const banner = document.createElement('p')
      banner.id = 'bn-easy-banner'
      banner.className = 'bn-easy-banner'
      banner.hidden = !a11yState.easyMode
      banner.textContent = t('🐢 여유모드 켜짐 · 속도와 제한 시간이 약 30% 여유로워지며, 명예의 전당 대신 내 기기에만 기록됩니다.')
      playBox.prepend(banner)
    }
  }

  mountedBar = true
  applyA11yClasses()
}

/**
 * 비즈니스 퍼널 CTA 카드 (놀이 → 책 / 손).
 * 공유 창·게임 종료 영역·토정비결 결과 아래에 자연스럽게 붙인다.
 */
export function buildCtaCard({ compact = false, booksUrl = DEFAULT_CTA.booksUrl, workUrl = DEFAULT_CTA.workUrl } = {}) {
  const card = document.createElement('aside')
  card.className = compact ? 'bn-cta-card bn-cta-compact' : 'bn-cta-card'
  card.setAttribute('aria-label', t('봄날웍스 더 보기'))
  card.innerHTML = `
    <span class="bn-cta-badge">${t('봄날웍스')}</span>
    <p class="bn-cta-title">${t('이 오락실처럼 직접 만든 전자책과 웹 서비스가 궁금하다면?')}</p>
    <div class="bn-cta-links">
      <a class="bn-cta-link" data-cta="books" href="${booksUrl}" target="_blank" rel="noopener">${t('책 보러가기 →')}</a>
      <a class="bn-cta-link bn-cta-link-sub" data-cta="work" href="${workUrl}" target="_blank" rel="noopener">${t('웹 제작 문의 →')}</a>
    </div>`
  for (const a of card.querySelectorAll('a[data-cta]')) {
    a.addEventListener('click', () => track(a.dataset.cta === 'books' ? 'cta_books' : 'cta_work'))
  }
  return card
}

export function mountCta(container, opts = {}) {
  if (!container) return null
  const existing = container.querySelector('.bn-cta-card')
  if (existing) return existing
  const card = buildCtaCard(opts)
  container.appendChild(card)
  return card
}

/* ---------- 로컬 최고 기록 TOP 3 (서버 오프라인 폴백 · 명예의 전당 없는 게임용) ---------- */

function readAllLocalRanks() {
  const raw = store.read(LOCAL_RANK_KEY, {})
  return raw && typeof raw === 'object' ? raw : {}
}

export function getLocalRanks(gameId, board = 'all') {
  const key = `${gameId}:${board}`
  const list = readAllLocalRanks()[key]
  return Array.isArray(list) ? list : []
}

/**
 * 로컬 TOP 3 저장.
 * compare: (a, b) => a가 더 좋으면 음수 (기본: score 큰 쪽이 위)
 */
export function saveLocalRank(gameId, board, { score, display, label = '' }, compare = (a, b) => b.score - a.score) {
  const all = readAllLocalRanks()
  const key = `${gameId}:${board}`
  const list = Array.isArray(all[key]) ? [...all[key]] : []
  const today = new Date().toISOString().slice(0, 10)
  list.push({ score, display: display || String(score), label, at: today })
  list.sort(compare)
  const top = list.slice(0, LOCAL_TOP)
  all[key] = top
  store.write(LOCAL_RANK_KEY, all)
  return top
}

/**
 * 명예의 전당 서버가 없는 게임(예: 주차장)을 위한 내 최고 기록 TOP 3 카드.
 */
export function createLocalBoard({ gameId, anchorId = 'local-rank-here', compare = (a, b) => b.score - a.score }) {
  let host = document.getElementById(anchorId)
  if (!host) {
    const playBox = document.querySelector('.play')
    if (playBox?.parentElement) {
      host = document.createElement('div')
      host.id = anchorId
      playBox.insertAdjacentElement('afterend', host)
    }
  }
  if (!host) return { show() {}, record() {} }

  const card = document.createElement('section')
  card.className = 'card hall bn-local-rank'
  card.hidden = true
  card.innerHTML = `<h2>${t('내 최고 기록 TOP 3')} <small class="hall-board"></small></h2>
    <ol class="hall-list"></ol>
    <p class="small">${t('이 브라우저에만 저장되는 내 최고 기록입니다.')}</p>`
  host.appendChild(card)

  const listBox = card.querySelector('.hall-list')
  const boardBox = card.querySelector('.hall-board')

  function render(board, title, list) {
    if (!list.length) {
      card.hidden = true
      return
    }
    boardBox.textContent = title || ''
    listBox.replaceChildren(
      ...list.slice(0, LOCAL_TOP).map((e, i) => {
        const li = document.createElement('li')
        li.innerHTML = `<b>${i + 1}</b><span class="hall-name"></span><span class="hall-score"></span><span class="hall-at"></span>`
        li.querySelector('.hall-name').textContent = e.label || t('내 기록')
        li.querySelector('.hall-score').textContent = e.display
        li.querySelector('.hall-at').textContent = (e.at || '').slice(5).replace('-', '.')
        return li
      }),
    )
    card.hidden = false
  }

  return {
    show(board = 'all', title = '') {
      render(board, title, getLocalRanks(gameId, board))
    },
    record(board, entry, title = '') {
      const top = saveLocalRank(gameId, board, entry, compare)
      render(board, title, top)
      return top
    },
  }
}

/**
 * 게임·페이지 공통 쉘 초기화.
 */
export function createShell({ gameId = 'play', easyMode = true, onAccessibilityChange } = {}) {
  if (typeof onAccessibilityChange === 'function') listeners.add(onAccessibilityChange)

  const init = () => {
    mountA11yControls({ easyMode })
    if (typeof onAccessibilityChange === 'function') {
      try {
        onAccessibilityChange({ ...a11yState })
      } catch {}
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true })
    else init()
  }

  return {
    gameId,
    get state() {
      return { ...a11yState }
    },
    isLarge: isLargeText,
    isEasy: isEasyMode,
    mountCta,
    saveLocalRank: (board, entry, compare) => saveLocalRank(gameId, board, entry, compare),
    getLocalRanks: (board) => getLocalRanks(gameId, board),
  }
}

// 가이드(bomnal_works_agy.md) 호환 클래스 래퍼
export class BomnalShell {
  constructor(config = {}) {
    this.shell = createShell(config)
  }
  get a11yState() {
    return this.shell.state
  }
  isEasy() {
    return this.shell.isEasy()
  }
  isLarge() {
    return this.shell.isLarge()
  }
  mountCta(container, opts) {
    return mountCta(container, opts)
  }
}

if (typeof window !== 'undefined') {
  window.BomnalShell = BomnalShell
  // data-shell="hub" 등으로 직접 로드된 페이지(예: 메인 허브)는 자동 초기화
  const auto = document.currentScript?.dataset?.shell || document.querySelector('script[data-shell]')?.dataset?.shell
  if (auto && !mountedBar) {
    createShell({ gameId: auto, easyMode: auto !== 'hub' && auto !== 'tojeong' })
  }
}
