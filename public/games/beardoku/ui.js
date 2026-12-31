import { createShell } from '../../js/shell.js'
import { mountAd } from '../../js/ad.js'
import { AD_CONFIG } from '../../js/ad-config.js'
import { makeT } from '../../js/lang.js'
import * as dicts from './strings.js'

const t = makeT(dicts)

function mountStoreLinks() {
  const cfg = AD_CONFIG?.beardokuApp
  if (!cfg?.enabled || !cfg?.url) return

  const actions = document.getElementById('bd-actions')
  if (actions && !actions.querySelector('[data-store-link]')) {
    const a = document.createElement('a')
    a.className = 'bd-btn'
    a.href = cfg.url
    a.target = '_blank'
    a.rel = 'noopener'
    a.dataset.storeLink = '1'
    a.textContent = t('Google Play 앱 ↗')
    actions.appendChild(a)
  }

  const host = document.getElementById('bd-store-here')
  if (host && !host.querySelector('.bd-store')) {
    const sec = document.createElement('section')
    sec.className = 'card bd-store'
    sec.setAttribute('aria-labelledby', 'store-title')

    const img = document.createElement('img')
    img.className = 'bd-store-icon'
    img.src = '/games/shots/beardoku.webp'
    img.alt = t('봄도쿠 앱 아이콘')
    img.width = 64
    img.height = 64
    img.loading = 'lazy'

    const body = document.createElement('div')
    body.className = 'bd-store-body'
    const h2 = document.createElement('h2')
    h2.id = 'store-title'
    h2.textContent = t('Android 앱으로도 만나 보세요 (Google Play)')
    const p = document.createElement('p')
    p.textContent = t('강제 전면 광고 없이 오프라인 720개 레벨 팩과 햅틱 진동으로 편하게 즐길 수 있습니다.')
    body.append(h2, p)

    const cta = document.createElement('a')
    cta.className = 'bd-btn bd-btn-primary bd-store-cta'
    cta.href = cfg.url
    cta.target = '_blank'
    cta.rel = 'noopener'
    cta.textContent = t('Google Play 바로가기 ↗')

    sec.append(img, body, cta)
    host.appendChild(sec)
  }
}

createShell({ gameId: 'beardoku', easyMode: false })
mountStoreLinks()
mountAd()
