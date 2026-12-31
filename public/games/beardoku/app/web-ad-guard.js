// 웹 배포 전용 광고 보상 UI 가드 (/js/ad-config.js 연동).
// AD_CONFIG.beardokuWebRewardedUi 가 true 가 아니면
// "광고 보고 아이템 받기 / 광고 +1 / 광고 보고 이어하기 / AD 배지" UI를 모두 숨긴다.
// (사이트 배너 애드센스 승인·Google Play 앱 출시 승인과 독립적으로 동작한다.)
import { AD_CONFIG } from '/js/ad-config.js'

const showRewardedUi = Boolean(AD_CONFIG?.beardokuWebRewardedUi)

if (!showRewardedUi) {
  document.documentElement.classList.add('no-web-ads')

  const style = document.createElement('style')
  style.id = 'web-ad-guard-style'
  style.textContent = `
    html.no-web-ads .reward-cta,
    html.no-web-ads .shop-card.featured,
    html.no-web-ads .shop-list,
    html.no-web-ads .shop-card.upcoming,
    html.no-web-ads .bottom-nav .nav-new,
    html.no-web-ads [data-web-ad-hidden="1"] {
      display: none !important;
    }
    html.no-web-ads .skill-btn:has(.skill-badge--ad) {
      opacity: 0.45;
      pointer-events: none;
    }
    html.no-web-ads .skill-badge--ad {
      font-size: 0 !important;
    }
    html.no-web-ads .skill-badge--ad::after {
      content: '0';
      font-size: 11px;
    }
    .web-no-ad-note {
      background: var(--cream-card, #fffbf0);
      border: var(--border-game, 2.5px solid #4a3121);
      border-radius: var(--radius-lg, 22px);
      padding: 16px;
      text-align: center;
      display: flex;
      flex-direction: column;
      gap: 4px;
      box-shadow: 0 4px 0 var(--wood-dark, #7a4b2a);
    }
    .web-no-ad-note strong {
      font-size: 0.96rem;
      font-weight: 900;
      color: var(--ink-dark, #4a3121);
    }
    .web-no-ad-note small {
      font-size: 0.8rem;
      font-weight: 700;
      line-height: 1.5;
      color: var(--ink-muted, #7c5d47);
    }
  `
  document.head.appendChild(style)

  const syncDom = () => {
    // 1. 오버레이(게임 오버·클리어 등) 안의 '광고 보고 ...' 버튼 숨기기
    for (const btn of document.querySelectorAll('.overlay .sheet button')) {
      const txt = btn.textContent || ''
      if (txt.includes('광고 보고') || txt.includes('광고 불러오는 중')) {
        if (btn.dataset.webAdHidden !== '1') btn.dataset.webAdHidden = '1'
      }
    }

    // 2. 게임 오버 안내 문구에서 광고 언급 정리
    for (const p of document.querySelectorAll('.overlay .sheet .sheet-text')) {
      const txt = p.textContent || ''
      if (txt.includes('광고를 보')) {
        const hasHoneyBtn = Boolean(
          p.parentElement?.querySelector('button.game-btn--honey'),
        )
        p.textContent = hasHoneyBtn
          ? '달콤한 꿀단지를 사용하거나 처음부터 다시 도전할 수 있어요!'
          : '생명이 모두 소진되었어요. 처음부터 다시 도전해 보세요!'
      }
    }

    // 3. 상점 탭: 광고 충전 카드가 숨겨진 자리에 깔끔한 보유 안내 표시
    const shop = document.querySelector('.shop-screen')
    if (shop && !shop.querySelector('.web-no-ad-note')) {
      const note = document.createElement('div')
      note.className = 'web-no-ad-note'
      note.innerHTML =
        '<strong>보유 아이템 현황</strong>' +
        '<small>웹 버전에서는 보유 중인 기본 아이템과 순수 논리로 플레이할 수 있어요.</small>'
      shop.appendChild(note)
    }
  }

  const startObserver = () => {
    const root = document.getElementById('app') || document.body
    syncDom()
    new MutationObserver(syncDom).observe(root, {
      childList: true,
      subtree: true,
    })
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startObserver, { once: true })
  } else {
    startObserver()
  }
}
