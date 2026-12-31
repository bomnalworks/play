// 사이트 공통 광고 한 자리 (#ad-here).
// 설정(public/js/ad-config.js)에서 provider 를 'coupang' | 'adsense' | 'off' 로 전환한다.
// - coupang : ad/coupang.html 에 태그가 있을 때만 한국어 페이지에 노출 (라벨·대가성 문구 포함)
// - adsense : 승인된 ca-pub / slot 이 입력되어 있으면 반응형 <ins class="adsbygoogle"> 를 직접 마운트
import { track } from './browser.js'
import { LANG } from './lang.js'
import { AD_CONFIG } from './ad-config.js'

const SRC = '/ad/coupang.html'   // /games/… 안에서도 같은 파일을 보도록 절대 경로
const ANCHOR = 'ad-here'   // 게임 페이지가 광고 자리로 비워 두는 곳. 붙일 데를 호출부마다 적지 않는다
const NOTICE = '이 사이트는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.'
const FALLBACK_H = '240'   // 광고 높이를 읽기 전에 쓰는 임시값. 지금 광고(상품 카드) 높이로 둬서 다 뜬 뒤 칸이 덜 출렁인다
const PROD_HOST = 'play.bomnalworks.com'

let adReady
function hasBanner() {
  adReady ??= fetch(SRC)
    .then((res) => {
      if (!res.ok) throw new Error(`ad ${res.status}`)   // 404·5xx 모두 아래 catch 로
      return res.text()
    })
    // 광고 요소(a·img·iframe)가 본문이나 template 안에 하나라도 있으면 광고가 있는 것이다.
    // "본문에 요소가 있나"로 보면 카드를 담는 deck·template·script 만 남아도 있다고 나온다.
    // 카드를 다 지우거나 태그를 지우고 주석만 남기면 광고가 안 뜬다.
    .then((html) => {
      const doc = new DOMParser().parseFromString(html, 'text/html')
      const AD = 'a, img, iframe'
      return Boolean(doc.body.querySelector(AD))
        || [...doc.querySelectorAll('template')].some((t) => t.content.querySelector(AD))
    })
    .catch(() => { adReady = undefined; return false })   // 한 번 끊겼다고 영구히 광고를 숨기지 않는다
  return adReady
}

// 같은 출처라 배너의 실제 높이를 읽어 칸을 맞춘다 - 빈 여백도 잘림도 없게.
// 배너는 칸 폭에 따라 줄어드니 화면을 돌리면 높이도 달라진다. 그래서 resize 때도 다시 잰다.
// 못 읽으면 임시값을 그대로 쓴다. 배너 크기를 바꿔도 코드는 안 고친다.
function fit(frame) {
  const h = frame.contentDocument?.body?.scrollHeight
  if (h) frame.height = String(h)
}

// 지금 떠 있는 틀은 화면에서 바로 찾는다. 따로 명단을 들고 있으면 "다른 생일로 보기"로
// 버려진 틀을 손으로 지워 줘야 하고, 깜빡하면 그대로 쌓인다.
let watching = false
function watchResize() {
  if (watching) return
  watching = true
  window.addEventListener('resize', () => {
    for (const frame of document.querySelectorAll('.ad iframe')) fit(frame)
  })
}

// 틀이 다 뜬 뒤. 배너를 제대로 받아 왔을 때만 자리를 남기고 노출로 센다.
function settle(frame, box) {
  const doc = frame.contentDocument
  // 틀을 만들자마자 오는 빈 문서(about:blank)의 load 는 배너가 아니다. 그냥 넘기고 진짜 문서를 기다린다.
  if (!doc || doc.URL === 'about:blank') return
  const images = [...doc.images]
  // <a><img> 배너의 그림을 하나도 못 받아 왔다면(광고 차단·쿠팡 장애) "광고" 글자와 빈 칸만 남는다.
  // 자리째 거둔다. 그림이 없는 광고(상품 카드 iframe)는 여기서 건드리지 않는다.
  if (images.length && images.every((img) => img.naturalWidth === 0)) {
    box.remove()
    return
  }
  // 그려진 게 없으면(광고 차단이 카드를 숨겼을 때) "광고" 글자만 남지 않게 자리째 거둔다.
  // 상품 카드는 다른 출처라, 네트워크에서 막혀 빈 카드로 뜨는 경우는 알 수 없다(빈 칸이 남고 노출로 센다).
  if (!doc.body.scrollHeight) {
    box.remove()
    return
  }
  fit(frame)
  track('ad_shown')   // 화면에 실제로 그려진 것만 센다 (틀은 보일 때 뜨는 lazy 다)
}

let adsenseScriptPromise = null
function loadAdSenseScript(client) {
  if (adsenseScriptPromise) return adsenseScriptPromise
  const existing = document.querySelector('script[data-adsense-client]')
  if (existing) {
    adsenseScriptPromise = Promise.resolve(true)
    return adsenseScriptPromise
  }
  adsenseScriptPromise = new Promise((resolve) => {
    const s = document.createElement('script')
    s.async = true
    s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`
    s.crossOrigin = 'anonymous'
    s.dataset.adsenseClient = client
    s.addEventListener('load', () => resolve(true), { once: true })
    s.addEventListener('error', () => { adsenseScriptPromise = null; resolve(false) }, { once: true })
    document.head.appendChild(s)
  })
  return adsenseScriptPromise
}

async function mountAdSense(target, cfg) {
  const client = String(cfg?.client || '').trim()
  const slot = String(cfg?.slot || '').trim()
  if (!client || !slot) return
  if (LANG !== 'ko' && !cfg?.allowEn) return
  // 로컬·미리보기 환경에서는 실광고 요청을 보내지 않는다 (무효 트래픽 방지)
  if (location.hostname !== PROD_HOST) return

  const box = document.createElement('div')
  box.className = 'ad ad-adsense'
  box.innerHTML = `<span class="ad-label">${LANG === 'ko' ? '광고' : 'Advertisement'}</span><div class="ad-slot"></div>`
  target.appendChild(box)

  const slotEl = box.querySelector('.ad-slot')
  if (getComputedStyle(box).display === 'none' || getComputedStyle(slotEl).display === 'none') {
    box.remove()
    return
  }

  const ins = document.createElement('ins')
  ins.className = 'adsbygoogle'
  ins.style.display = 'block'
  ins.dataset.adClient = client
  ins.dataset.adSlot = slot
  ins.dataset.adFormat = cfg?.format || 'auto'
  ins.dataset.fullWidthResponsive = cfg?.fullWidthResponsive === false ? 'false' : 'true'
  slotEl.appendChild(ins)

  try {
    const loaded = await loadAdSenseScript(client)
    if (!loaded) { box.remove(); return }
    ;(window.adsbygoogle = window.adsbygoogle || []).push({})
    track('ad_shown')
  } catch {
    box.remove()
  }
}

async function mountCoupang(target) {
  if (LANG !== 'ko') return // 쿠팡은 국내 쇼핑몰이라 외국어 페이지에는 광고를 붙이지 않는다 (대가성 문구도 한국어뿐)

  // 배너가 있는지 알아보기 전에 빈 자리를 먼저 붙여 둔다. 그래야 알아보는 사이에 한 번 더
  // 불려도 바로 위 가드에 걸린다. 아직 숨겨 둬서 테두리가 번쩍하지는 않는다.
  const box = document.createElement('div')
  box.className = 'ad'
  box.hidden = true
  target.appendChild(box)

  try {
    if (!(await hasBanner())) { box.remove(); return }

    box.innerHTML = `<span class="ad-label">광고</span><div class="ad-slot"></div><p class="ad-notice">${NOTICE}</p>`
    box.hidden = false   // 보여야 틀이 제 폭을 갖고 높이를 잴 수 있다

    // 광고 차단 프로그램이 이 자리를 숨기면 "광고" 글자만 덩그러니 남는다. 그럴 땐 자리까지 거둔다.
    // 그림 요청만 막혔을 때는 위 settle() 이 같은 일을 한다.
    const slot = box.querySelector('.ad-slot')
    if (getComputedStyle(box).display === 'none' || getComputedStyle(slot).display === 'none') {
      box.remove()
      return
    }

    const frame = document.createElement('iframe')
    frame.src = SRC
    frame.title = '광고'
    frame.loading = 'lazy'
    frame.height = FALLBACK_H
    frame.setAttribute('scrolling', 'no')
    frame.addEventListener('load', () => settle(frame, box))
    slot.appendChild(frame)
    watchResize()
  } catch {
    box.remove()   // 광고가 없어도 운세와 놀이는 그대로 된다
  }
}

/** 광고 자리를 한 번 만든다. 배너가 없거나 이미 붙어 있으면 아무것도 하지 않는다. */
export async function mountAd(target = document.getElementById(ANCHOR)) {
  if (!target || target.querySelector('.ad')) return
  const provider = AD_CONFIG?.provider || 'coupang'
  if (provider === 'off') return
  if (provider === 'adsense') {
    await mountAdSense(target, AD_CONFIG.adsense)
    return
  }
  await mountCoupang(target)
}
