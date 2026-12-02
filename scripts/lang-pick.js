// 언어 고르기 - 빌드(build-i18n.mjs)가 다른 언어 페이지가 있는 모든 페이지의 head 에 그대로 넣는다 (주석은 빼고).
// 1) 전에 언어를 골랐으면 그 언어 페이지로 바로 넘긴다 (그리기 전에). 고른 적 없는 사람·검색 로봇은 넘기지 않는다.
// 2) 고른 적이 없고 브라우저 첫 언어가 이 페이지와 다르면, 그 언어 페이지가 있을 때 맨 위에 안내 띠를 띄운다.
// 3) 머리의 언어 목록이나 띠에서 고르면 저장한다. 띠를 닫으면 지금 언어를 고른 것으로 친다.
// 언어 페이지 목록은 head 의 <link rel="alternate" hreflang> 에서 읽는다 - 따로 적어 두지 않는다.
;(() => {
  const KEY = 'bomnal-lang-v1'
  const SAY = { ko: ['한국어로 보기', '닫기'], en: ['View this page in English', 'Close'] }
  const here = document.documentElement.lang
  const read = () => {
    try {
      return localStorage.getItem(KEY)
    } catch {
      return null
    }
  }
  const keep = (lang) => {
    try {
      localStorage.setItem(KEY, lang)
    } catch {}
  }
  const page = (lang) => {
    const link = document.querySelector(`link[rel="alternate"][hreflang="${lang}"]`)
    return link && new URL(link.href).pathname + location.search + location.hash
  }
  const saved = read()
  if (saved && saved !== here && page(saved)) return location.replace(page(saved))

  // 가운데 단추로 새 탭에 열 때(auxclick)도 저장한다 - 안 그러면 새 탭이 저장된 언어로 도로 넘어간다.
  // 오른쪽 단추(메뉴 열기·주소 복사)는 고른 것이 아니라 뺀다.
  const remember = (e) => {
    const a = e.target.closest?.('a[hreflang]')
    if (a) keep(a.hreflang)
  }
  document.addEventListener('auxclick', (e) => e.button === 1 && remember(e))
  document.addEventListener('click', (e) => {
    remember(e)
    const open = document.querySelector('details.langs[open]')
    if (open && !open.contains(e.target)) open.open = false
  })
  if (saved) return
  const first = (navigator.languages?.length ? navigator.languages : [navigator.language])
    .map((l) => String(l).slice(0, 2).toLowerCase())
    .find((l) => l === here || page(l))
  if (!first || first === here || !SAY[first]) return
  document.addEventListener('DOMContentLoaded', () => {
    const bar = document.createElement('div')
    bar.className = 'lang-bar'
    bar.lang = first
    const go = document.createElement('a')
    go.href = page(first)
    go.hreflang = first
    go.textContent = `${SAY[first][0]} →`
    const close = document.createElement('button')
    close.type = 'button'
    close.textContent = '×'
    close.setAttribute('aria-label', SAY[first][1])
    close.addEventListener('click', () => {
      keep(here)
      bar.remove()
    })
    bar.append(go, close)
    document.body.prepend(bar)
  })
})()
