// 봄날 운세 오락실 공통 쉘 모듈 (접근성 도우미 바 · 비즈니스 퍼널 CTA · 로컬 TOP 3 랭킹).
// 기존 play.bomnalworks.com 헤더·다크모드·다국어(lang.js)·명예의 전당(scores.js)·기록 공유(share.js)와 함께 동작한다.
//
// 쓰는 법 (게임 ui.js / game.js):
//   import { createShell } from '../../js/shell.js'
//   const shell = createShell({ gameId: 'snake', onAccessibilityChange: (state) => { ... } })
//   shell.isEasy() // true 면 속도·제한시간 ~30% 완화
import { store, track } from './browser.js'
import { initBgm, isBgmOn, toggleBgm, setBgmTempo, onBgmChange } from './bgm.js'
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
  setBgmTempo(a11yState.easyMode ? 0.84 : 1)
  applyA11yClasses()
  for (const fn of listeners) {
    try {
      fn({ ...a11yState })
    } catch {
      /* 개별 콜백 오류가 다른 UI를 막지 않게 */
    }
  }
}

function utilityHintText() {
  if (a11yState.largeText && a11yState.easyMode) return t('큰글씨 · 여유모드 켜짐 (+35% 여유)')
  if (a11yState.easyMode) return t('여유모드 켜짐 · 속도·시간 +35% 여유')
  if (a11yState.largeText) return t('큰글씨 켜짐 · 글자와 버튼 확대')
  return t('어린이부터 시니어까지 편하게 즐기는 맞춤 보기')
}

function applyA11yClasses() {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('bn-large-text', a11yState.largeText)
  document.documentElement.classList.toggle('bn-easy-mode', a11yState.easyMode)
  const textBtn = document.getElementById('bn-toggle-text')
  if (textBtn) {
    textBtn.classList.toggle('active', a11yState.largeText)
    textBtn.setAttribute('aria-pressed', String(a11yState.largeText))
    textBtn.textContent = a11yState.largeText ? `✓ ${t('가+ 큰글씨')}` : t('가+ 큰글씨')
  }
  const easyBtn = document.getElementById('bn-toggle-easy')
  if (easyBtn) {
    easyBtn.classList.toggle('active', a11yState.easyMode)
    easyBtn.setAttribute('aria-pressed', String(a11yState.easyMode))
    easyBtn.textContent = a11yState.easyMode ? `✓ ${t('🐢 여유모드')}` : t('🐢 여유모드')
  }
  const bgmBtn = document.getElementById('bn-toggle-bgm')
  if (bgmBtn) {
    const on = isBgmOn()
    bgmBtn.classList.toggle('active', on)
    bgmBtn.setAttribute('aria-pressed', String(on))
    bgmBtn.textContent = on ? `🎵 ${t('배경음악 켜짐')}` : `🔇 ${t('배경음악 꺼짐')}`
  }
  const hint = document.getElementById('bn-utility-hint')
  if (hint) hint.textContent = utilityHintText()
  const bar = document.getElementById('bn-utility-bar')
  if (bar) bar.classList.toggle('is-active', a11yState.largeText || a11yState.easyMode)
  const badge = document.getElementById('bn-easy-banner')
  if (badge) badge.hidden = !a11yState.easyMode
}

export const isLargeText = () => a11yState.largeText
export const isEasyMode = () => a11yState.easyMode
export const getAccessibility = () => ({ ...a11yState })

/**
 * 본문 상단(.play-tabs 바로 아래)에 눈에 잘 띄는 봄날 맞춤 도우미 바를 붙인다.
 * 기존 3개 사이트 공통 헤더(.top)와 충돌 없이 접근성 토글(가+ 큰글씨, 🐢 여유모드)을 제공한다.
 */
function mountA11yControls({ easyMode = true, hasBgm = false } = {}) {
  if (typeof document === 'undefined') return
  const existing = document.getElementById('bn-utility-bar')
  if (existing) {
    const easyBtn = document.getElementById('bn-toggle-easy')
    if (easyBtn) easyBtn.hidden = !easyMode
    applyA11yClasses()
    return
  }

  const tabs = document.querySelector('.play-tabs')
  const main = document.querySelector('main.wrap')
  if (!tabs && !main) return

  const bar = document.createElement('section')
  bar.className = 'bn-utility-bar'
  bar.id = 'bn-utility-bar'
  bar.setAttribute('aria-label', t('보기 및 난이도 도우미'))

  const lead = document.createElement('div')
  lead.className = 'bn-utility-lead'
  lead.innerHTML = `<strong class="bn-utility-brand">🐻 ${t('봄날 도우미')}</strong><span class="bn-utility-hint" id="bn-utility-hint"></span>`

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

  if (hasBgm) {
    const bgmBtn = document.createElement('button')
    bgmBtn.type = 'button'
    bgmBtn.className = 'bn-btn-pill'
    bgmBtn.id = 'bn-toggle-bgm'
    bgmBtn.addEventListener('click', () => {
      const next = toggleBgm()
      track(next ? 'bgm_on' : 'bgm_off')
      applyA11yClasses()
    })
    onBgmChange(() => applyA11yClasses())
    group.appendChild(bgmBtn)
  }

  bar.append(lead, group)
  if (tabs) tabs.insertAdjacentElement('afterend', bar)
  else main.prepend(bar)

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
 * 공유 모달·결과 리포트·게임 페이지·허브·토정비결 결과에 자연스럽게 붙인다.
 */
export function buildCtaCard({ compact = false, hero = false, booksUrl = DEFAULT_CTA.booksUrl, workUrl = DEFAULT_CTA.workUrl } = {}) {
  const card = document.createElement('aside')
  card.className = hero ? 'bn-cta-card bn-hub-cta' : compact ? 'bn-cta-card bn-cta-compact' : 'bn-cta-card'
  card.setAttribute('aria-label', t('봄날웍스 더 보기'))
  if (hero) {
    card.innerHTML = `
      <div class="bn-hub-cta-body">
        <span class="bn-cta-badge">BOMNAL WORKS · ${t('책 · 손')}</span>
        <h2 class="bn-hub-cta-title">${t('이 오락실처럼 직접 만든 전자책과 웹 서비스가 궁금하다면?')}</h2>
        <p class="bn-hub-cta-desc">${t('설치 없이 바로 즐기는 웹 게임부터 1인 개발 전자책·맞춤 웹 제작까지, 봄날웍스의 다른 작업도 구경해 보세요.')}</p>
      </div>
      <div class="bn-hub-cta-actions">
        <a class="bn-cta-btn bn-cta-btn-primary" data-cta="books" href="${booksUrl}" target="_blank" rel="noopener">${t('책 보러가기 →')}</a>
        <a class="bn-cta-btn bn-cta-btn-sub" data-cta="work" href="${workUrl}" target="_blank" rel="noopener">${t('웹 제작 문의 →')}</a>
      </div>`
  } else {
    card.innerHTML = `
      <span class="bn-cta-badge">🐻 ${t('봄날웍스')}</span>
      <p class="bn-cta-title">${t('이 오락실처럼 직접 만든 전자책과 웹 서비스가 궁금하다면?')}</p>
      <div class="bn-cta-links">
        <a class="bn-cta-link" data-cta="books" href="${booksUrl}" target="_blank" rel="noopener">${t('책 보러가기 →')}</a>
        <a class="bn-cta-link bn-cta-link-sub" data-cta="work" href="${workUrl}" target="_blank" rel="noopener">${t('웹 제작 문의 →')}</a>
      </div>`
  }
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

/**
 * 허브 및 개별 게임 페이지에 상시 CTA 섹션을 배치한다 (페이지 레이아웃을 흔들지 않게 본문 하단 구역에).
 */
function mountPageCta(gameId) {
  if (typeof document === 'undefined') return
  if (document.getElementById('bn-page-cta')) return

  if (gameId === 'hub') {
    const gamesList = document.querySelector('ul.games')
    if (!gamesList) return
    const slot = document.createElement('div')
    slot.id = 'bn-page-cta'
    mountCta(slot, { hero: true })
    gamesList.insertAdjacentElement('afterend', slot)
    return
  }

  if (gameId === 'tojeong') return // 토정비결은 결과 카드 안에 직접 mountCta 한다

  const howto = document.querySelector('section.howto')
  if (howto) {
    const slot = document.createElement('div')
    slot.id = 'bn-page-cta'
    mountCta(slot)
    howto.insertAdjacentElement('beforebegin', slot)
  }
}

/* ---------- 로컬 최고 기록 TOP 3 (서버 오프라인 폴백 · 결과 리포트 · 주차장 등) ---------- */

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
 * 게임의 모든 보드에서 저장된 로컬 기록 중 최신/상위 최대 3개를 가져온다 (결과 리포트 모달 표시용).
 */
export function getRecentLocalRanks(gameId) {
  const all = readAllLocalRanks()
  const prefix = `${gameId}:`
  const merged = []
  for (const [k, list] of Object.entries(all)) {
    if (!k.startsWith(prefix) || !Array.isArray(list)) continue
    for (const item of list) merged.push(item)
  }
  return merged.slice(0, LOCAL_TOP)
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
        // 옛 기록의 '내 기록' 표시는 저장된 이니셜이 있으면 그 이니셜로 보여 준다 (scores.js 와 같은 열쇠)
        const saved = store.read('bomnal-hall-name-v1', '')
        li.querySelector('.hall-name').textContent =
          e.label && e.label !== t('내 기록') ? e.label : saved || t('내 기록')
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

  const hasBgm = initBgm(gameId)
  if (hasBgm) setBgmTempo(a11yState.easyMode ? 0.84 : 1)

  const init = () => {
    mountA11yControls({ easyMode, hasBgm })
    mountPageCta(gameId)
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
    setTempo: setBgmTempo,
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
