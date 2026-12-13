// 다른 언어 페이지를 한국어 페이지에서 만든다:  public/games/pour/index.html  →  public/en/games/pour/index.html
//
// 사전: i18n/<언어>/*.mjs - 페이지마다 하나 (export const page = '/games/pour/', export default [[한국어 조각, 번역 조각], …]),
//       i18n/<언어>/common.mjs - 머리·발처럼 여러 페이지에 같은 조각 (page 없음).
//       조각은 페이지 HTML 을 그대로 잘라 온 글이다 (태그째로 옮겨도 된다). 페이지 것을 먼저, common 을 나중에 바꾼다.
// 만들면서 보는 것 - 하나라도 어긋나면 멈춘다:
//   · 사전 조각이 페이지에 없다 (한국어 페이지 글이 바뀌었다 → 사전도 고친다)
//   · 바꾸고 나서 한국어가 남았다 (새로 넣은 한국어 글을 사전에 더한다)
// 그 밖에 하는 일: 주석 빼기, <html lang>·og:locale·canonical 바꾸기, 상대 주소를 절대 주소로(JS·CSS 는 한국어 페이지 것을 같이 쓴다),
//   사이트 안 링크를 그 언어 페이지로, 언어별 주소(hreflang)·언어 고르기 목록·고르기 스크립트를 한국어 페이지와 번역 페이지 모두에 넣기,
//   sitemap.xml 에 번역 페이지 넣기.
// 쓰는 법: node scripts/build-i18n.mjs            (모두 - npm run build 가 부른다)
//          node scripts/build-i18n.mjs /games/pour/  (그 페이지만 - 작업 중 확인용. 안 쓰는 common 조각 검사는 건너뛴다)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { pathToFileURL } from 'node:url'
import { LANGS as ALL_LANGS } from '../public/js/lang.js'

const ROOT = join(import.meta.dirname, '..')
const PUBLIC = join(ROOT, 'public')
const SITE = 'https://play.bomnalworks.com'
const LANGS = ALL_LANGS.filter((lang) => lang !== 'ko') // 한국어 말고 만드는 언어 (목록은 public/js/lang.js 한 곳)
const NAMES = { ko: '한국어', en: 'English' } // 언어 목록에 쓰는 이름 - 늘 그 언어로 적는다
const LOCALE = { ko: 'ko_KR', en: 'en_US' }
const KEEP = ['봄날의곰'] // 번역 페이지에 한국어로 남겨도 되는 말 (사업자 상호)
const HANGUL = /[가-힣]/

const only = process.argv.slice(2)
const pagePath = (page) => join(PUBLIC, page, 'index.html')
const localUrl = (lang, page) => (lang === 'ko' ? page : `/${lang}${page}`)
const lf = (text) => text.replace(/\r\n/g, '\n')

// 사전 읽기
async function loadDicts(lang) {
  const dir = join(ROOT, 'i18n', lang)
  const pages = new Map()
  let common = []
  for (const file of readdirSync(dir, { recursive: true })) {
    if (!String(file).endsWith('.mjs')) continue
    const mod = await import(pathToFileURL(join(dir, String(file))).href)
    if (mod.page) {
      if (pages.has(mod.page)) throw new Error(`${lang}: ${mod.page} 사전이 둘입니다`)
      if (!existsSync(pagePath(mod.page))) throw new Error(`${lang}: ${file} 의 page ${mod.page} 에 한국어 페이지가 없습니다`)
      pages.set(mod.page, { file: String(file), pairs: mod.default })
    } else common = mod.default
  }
  return { pages, common }
}

const dicts = Object.fromEntries(await Promise.all(LANGS.map(async (lang) => [lang, await loadDicts(lang)])))
// 페이지마다 있는 언어 (한국어는 늘 있다)
const langsOf = (page) => ['ko', ...LANGS.filter((lang) => dicts[lang].pages.has(page))]
const allPages = [...new Set(LANGS.flatMap((lang) => [...dicts[lang].pages.keys()]))]

/* ---------- 빌드가 맡는 자리 (한국어 페이지에도 넣는다) ---------- */

const pickScript = readFileSync(join(ROOT, 'scripts', 'lang-pick.js'), 'utf8')
  .split('\n')
  .filter((line) => !/^\s*\/\//.test(line))
  .filter(Boolean)
  .join('\n')

const GLOBE = '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M1.5 8h13M8 1.5c2 2 2.6 4.2 2.6 6.5S10 12.5 8 14.5M8 1.5C6 3.5 5.4 5.7 5.4 8S6 12.5 8 14.5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>'

function headBlock(page) {
  const langs = langsOf(page)
  const links = langs.map((lang) => `<link rel="alternate" hreflang="${lang}" href="${SITE}${localUrl(lang, page)}" />`)
  // 맞는 언어가 없는 사람(일본어·중국어 등)에게는 영어 페이지를 (없으면 한국어)
  const fallback = langs.includes('en') ? 'en' : 'ko'
  links.push(`<link rel="alternate" hreflang="x-default" href="${SITE}${localUrl(fallback, page)}" />`)
  return `${links.join('\n')}\n<script data-lang>\n${pickScript}\n</script>\n`
}

function langMenu(page, current) {
  const items = langsOf(page).map((lang) => {
    const on = lang === current ? ' aria-current="true"' : ''
    return `        <li><a href="${localUrl(lang, page)}" hreflang="${lang}" lang="${lang}"${on}>${NAMES[lang]}</a></li>`
  })
  return `    <details class="langs">\n      <summary>${GLOBE}<span>${NAMES[current]}</span></summary>\n      <ul>\n${items.join('\n')}\n      </ul>\n    </details>\n`
}

const HEAD_RE = /^<link rel="alternate" hreflang="[^"]*" href="[^"]*" \/>\n|^<script data-lang>\n[\s\S]*?\n<\/script>\n/gm
const MENU_RE = /^ *<details class="langs">\n[\s\S]*?<\/details>\n/m
const CANONICAL_RE = /^<link rel="canonical" href="[^"]*" \/>\n/m
const BRAND_RE = /^ *<p class="brand">.*<\/p>\n/m

const strip = (html) => html.replace(HEAD_RE, '').replace(MENU_RE, '')

function placeManaged(html, page, lang, where) {
  if (langsOf(page).length < 2) return html
  if (!CANONICAL_RE.test(html) || !BRAND_RE.test(html)) throw new Error(`${where}: canonical 링크나 <p class="brand"> 줄을 못 찾았습니다`)
  return html.replace(CANONICAL_RE, (m) => m + headBlock(page)).replace(BRAND_RE, (m) => m + langMenu(page, lang))
}

/* ---------- 번역 페이지 만들기 ---------- */

function translate(lang, page, used) {
  const where = `${lang}${page}`
  let html = strip(lf(readFileSync(pagePath(page), 'utf8')))
  html = html.replace(/^[ \t]*<!--[\s\S]*?-->[ \t]*\n/gm, '').replace(/<!--[\s\S]*?-->/g, '')

  const { pairs } = dicts[lang].pages.get(page)
  const missing = []
  for (const [ko, text] of pairs) {
    if (!html.includes(ko)) missing.push(ko)
    else html = html.split(ko).join(text)
  }
  for (const [i, [ko, text]] of dicts[lang].common.entries()) {
    if (!html.includes(ko)) continue
    used.add(i)
    html = html.split(ko).join(text)
  }
  if (missing.length) {
    throw new Error(`${where}: 사전(${dicts[lang].pages.get(page).file})에 있는데 페이지에 없는 조각 - 한국어 페이지가 바뀌었으면 사전도 고치세요:\n${missing.map((m) => `  · ${m.slice(0, 120)}`).join('\n')}`)
  }

  html = html
    .replace('<html lang="ko">', `<html lang="${lang}">`)
    .replace(`content="${LOCALE.ko}"`, `content="${LOCALE[lang]}"`)
    // 사이트 주소(canonical·og:url)와 사이트 안 링크를 그 언어 페이지로
    .replace(/"(https:\/\/play\.bomnalworks\.com)?(\/[^"#?]*)([?#][^"]*)?"/g, (m, site = '', path, rest = '') => {
      if (!dicts[lang].pages.has(path)) return m
      return `"${site}${localUrl(lang, path)}${rest}"`
    })
    // 상대 주소(게임 JS·CSS·그림)는 한국어 페이지 자리를 그대로 쓴다
    .replace(/\b(href|src)="(?![a-z]+:|\/|#)([^"]+)"/g, (m, attr, url) => {
      const u = new URL(url, SITE + page)
      return `${attr}="${u.pathname}${u.search}${u.hash}"` // ?v= 같은 캐시 깨기 꼬리는 남긴다
    })

  const left = [...html.matchAll(/[^<>\n]*[가-힣][^<>\n]*/g)]
    .map((m) => m[0].trim())
    .filter((text) => HANGUL.test(KEEP.reduce((s, k) => s.replaceAll(k, ''), text)))
  if (left.length) {
    throw new Error(`${where}: 번역하지 않은 한국어가 남았습니다 - 사전(i18n/${lang}/)에 더하세요:\n${[...new Set(left)].map((t) => `  · ${t.slice(0, 120)}`).join('\n')}`)
  }

  html = placeManaged(html, page, lang, where)
  return html.replace(/<head>\n/, `<head>\n<!-- 만든 파일: scripts/build-i18n.mjs 가 ${page} 한국어 페이지와 i18n/${lang}/ 사전으로 만든다. 여기를 고치지 말 것 -->\n`)
}

/* ---------- 돌리기 ---------- */

const targets = only.length ? only : allPages
for (const page of targets) if (!allPages.includes(page)) throw new Error(`${page} 사전이 없습니다 (i18n/<언어>/ 에 page 가 ${page} 인 파일)`)

let wrote = 0
const write = (file, text) => {
  const old = existsSync(file) ? lf(readFileSync(file, 'utf8')) : null
  if (old === text) return
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, text)
  wrote++
}

for (const page of targets) {
  // 한국어 페이지: 언어별 주소·언어 목록을 넣는다
  const ko = lf(readFileSync(pagePath(page), 'utf8'))
  write(pagePath(page), placeManaged(strip(ko), page, 'ko', `ko${page}`))
}
const used = Object.fromEntries(LANGS.map((lang) => [lang, new Set()]))
for (const lang of LANGS) {
  for (const page of targets) {
    if (!dicts[lang].pages.has(page)) continue
    write(join(PUBLIC, lang, page, 'index.html'), translate(lang, page, used[lang]))
  }
  if (!only.length) {
    const unused = dicts[lang].common.filter((_, i) => !used[lang].has(i)).map(([ko]) => ko)
    if (unused.length) throw new Error(`${lang}: common.mjs 에 어느 페이지에도 없는 조각:\n${unused.map((m) => `  · ${m.slice(0, 120)}`).join('\n')}`)
  }
}

// sitemap.xml - 한국어 주소 바로 아래에 번역 주소를 둔다
const mapFile = join(PUBLIC, 'sitemap.xml')
const map = lf(readFileSync(mapFile, 'utf8'))
  .split('\n')
  .filter((line) => !LANGS.some((lang) => line.includes(`<loc>${SITE}/${lang}/`)))
  .flatMap((line) => {
    const path = line.match(/<loc>https:\/\/play\.bomnalworks\.com(\/[^<]*)<\/loc>/)?.[1]
    if (!path) return [line]
    return [line, ...LANGS.filter((lang) => dicts[lang].pages.has(path)).map((lang) => line.replace(`${SITE}${path}`, `${SITE}${localUrl(lang, path)}`))]
  })
  .join('\n')
write(mapFile, map)

console.log(`✔ 번역 페이지 ${targets.length}곳 × ${LANGS.join('·')} (바뀐 파일 ${wrote}개)`)
