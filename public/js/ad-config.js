// 사이트 공통 광고 · 앱 출시 링크 설정 (각 항목을 독립적으로 켜고 끌 수 있습니다).
//
// 1. 애드센스 승인 시:
//    - provider 를 'adsense' 로 바꾸고 adsense.client · adsense.slot 입력
//    - (권장) public/ads.txt 에 애드센스가 안내한 한 줄 추가
//
// 2. Google Play 앱 출시 승인 시 (애드센스와 별도):
//    - beardokuApp.enabled 를 true 로 변경
//
// 3. 봄도쿠 웹 내부 "광고 보고 아이템/이어하기" UI (별도):
//    - 웹용 보상형 광고를 실제로 연결하기 전까지는 false 유지
export const AD_CONFIG = {
  // 1) 사이트 배너 광고 (#ad-here 자리)
  provider: 'coupang', // 'coupang' | 'adsense' | 'off'
  adsense: {
    client: '', // 예: 'ca-pub-1234567890123456'
    slot: '',   // 예: '9876543210'
    format: 'auto',
    fullWidthResponsive: true,
    allowEn: true, // true 이면 영어 페이지(/en/)에도 애드센스 표시
  },

  // 2) 봄도쿠 Google Play 앱 출시 승인 (애드센스와 독립)
  beardokuApp: {
    enabled: false,
    url: 'https://play.google.com/store/apps/details?id=com.bomnalworks.beardoku',
  },

  // 3) 봄도쿠 웹 내부 보상형 광고 UI 표시 여부 (애드센스 배너·앱 승인과 독립)
  beardokuWebRewardedUi: false,
}
