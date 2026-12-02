// 화면 글자 언어 - 한국어 페이지(/…)와 영어 페이지(/en/…)가 같은 JS 를 쓴다. 언어는 <html lang> 으로 안다.
//
// 글자는 한국어 원문을 그대로 열쇠로 쓴다:  t('{n}단계', { n: 3 })  →  한국어 '3단계', 영어 'Level 3'.
// 사전은 게임마다 strings.js (공용 모듈은 js/strings.js) 에 언어별로 둔다: export const en = { 원문: 번역 }.
// 사전에 없는 글은 한국어 그대로 나온다 - 빠진 글·안 쓰는 글은 tests/i18n.test.js 가 잡는다.
// 번역은 글자이거나 함수 ({ n }) => … - 영어 단수·복수처럼 숫자에 따라 말이 바뀔 때 함수로 쓴다.
// 페이지(HTML) 글자는 빌드가 옮긴다 (scripts/build-i18n.mjs, 사전은 i18n/<언어>/).

export const LANGS = ['ko', 'en'] // 언어 목록은 여기 한 곳 (빌드·테스트도 읽는다). 더하면 각 strings.js·i18n/<언어>/·build-i18n.mjs 의 NAMES·LOCALE, 아래 LOCALES 도 채운다
const pageLang = globalThis.document?.documentElement.lang
export const LANG = LANGS.includes(pageLang) ? pageLang : 'ko' // 화면 없이(테스트) 부르면 한국어

const fill = (text, vars) => (vars ? text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : text)

/** dicts: strings.js 를 통째로 ({ en: {…} }) → t(원문, 값) */
export function makeT(dicts) {
  const dict = (LANG !== 'ko' && dicts[LANG]) || {}
  return (ko, vars) => {
    const text = dict[ko] ?? ko
    return typeof text === 'function' ? text(vars ?? {}) : fill(text, vars)
  }
}

/** 이 언어의 페이지 주소: '/games/pour/' → 영어 페이지에서는 '/en/games/pour/' */
export const localPath = (path) => (LANG === 'ko' ? path : `/${LANG}${path}`)

/** 숫자 자리 표시 (1,234) */
const LOCALES = { ko: 'ko-KR', en: 'en-US' }
export const num = (n) => n.toLocaleString(LOCALES[LANG])

/** 월·일 (한국어 '12월 2일', 영어 'Dec 2'). 사전 안의 번역 함수는 그 언어를 lang 으로 준다 */
export const monthDay = (m, d, lang = LANG) =>
  new Date(Date.UTC(2000, m - 1, d)).toLocaleDateString(LOCALES[lang], { month: 'short', day: 'numeric', timeZone: 'UTC' })
