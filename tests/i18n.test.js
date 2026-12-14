// 화면 글자 번역 검사 - JS 안의 한국어 글이 모두 사전(strings.js)을 거쳐 나가는지 본다.
//
// 1) 한국어가 든 글자는 t('원문') 로 감싸거나, 사전 열쇠와 똑같아야 한다 (logic.js 의 이름표처럼 ui 가 t(이름) 으로 옮기는 것).
//    console·Error 에 넣는 개발용 글은 빼고 본다.
// 2) t('원문') 의 원문은 모든 언어 사전에 있어야 하고, 사전에는 어디서도 안 쓰는 원문이 없어야 한다.
// 3) 번역의 {자리} 는 원문에 있는 것만 쓰고, 번역에 한국어가 남지 않는다.
// 페이지(HTML) 쪽은 scripts/build-i18n.mjs 가 만들면서 같은 것을 본다.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { LANGS as ALL_LANGS } from '../public/js/lang.js'
import { GAMES as HALL } from '../public/js/scores-rules.js'

const ROOT = join(import.meta.dirname, '..', 'public')
const I18N = join(import.meta.dirname, '..', 'i18n')
const HANGUL = /[가-힣]/
const LANGS = ALL_LANGS.filter((lang) => lang !== 'ko') // 한국어 말고 사전이 있어야 하는 언어

// 묶음 하나 = 사전 하나와 그 사전을 쓰는 파일들
const units = [
  { name: 'js (공용)', dict: join(ROOT, 'js', 'strings.js'), files: ['share.js', 'record.js', 'scores.js', 'scores-rules.js', 'sound.js', 'shell.js'].map((f) => join(ROOT, 'js', f)) },
]
// 번역을 시작한 게임 = strings.js 나 번역 페이지 사전(i18n/<언어>/games/<게임>.mjs)이 있는 게임.
// 둘 다 없으면 한국어로만 먼저 낸 게임이라 건너뛴다 (사전 하나만 있으면 아래 검사가 빠진 쪽을 알려 준다)
const GAMES = readdirSync(join(ROOT, 'games'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(ROOT, 'games', d.name, 'index.html')))
  .filter((d) => existsSync(join(ROOT, 'games', d.name, 'strings.js')) || LANGS.some((lang) => existsSync(join(I18N, lang, 'games', `${d.name}.mjs`))))
  .map((d) => d.name)
for (const g of GAMES) {
  const dir = join(ROOT, 'games', g)
  units.push({
    name: `games/${g}`,
    dict: join(dir, 'strings.js'),
    files: readdirSync(dir).filter((f) => f.endsWith('.js') && f !== 'strings.js').map((f) => join(dir, f)),
  })
}

/* ---------- 작은 JS 글자 읽개: 주석을 건너뛰고 글자('…' "…" `…`)만 뽑는다 ---------- */

// 이 글자 앞에 '/' 가 오면 나눗셈이 아니라 정규식이 시작된다
const BEFORE_REGEX = new Set(['', '(', ',', '=', ':', '[', '!', '&', '|', '?', '{', '}', ';', '+', '-', '*', '%', '<', '>', '~', '^'])

function scan(src) {
  const out = [] // { text, at, template }
  let i = 0
  let prev = '' // 마지막으로 본 (빈칸·주석이 아닌) 글자

  function quoted(q) {
    const start = i
    let text = ''
    i++
    while (i < src.length && src[i] !== q) {
      if (src[i] === '\\') {
        text += src[i] + src[i + 1]
        i += 2
      } else text += src[i++]
    }
    i++
    out.push({ text, at: start, template: false })
  }

  function template() {
    const start = i
    let text = ''
    i++
    while (i < src.length && src[i] !== '`') {
      if (src[i] === '\\') {
        text += src[i] + src[i + 1]
        i += 2
      } else if (src[i] === '$' && src[i + 1] === '{') {
        i += 2
        code(true)
        i++ // 닫는 }
        text += '${…}'
      } else text += src[i++]
    }
    i++
    out.push({ text, at: start, template: true })
  }

  function regex() {
    i++
    let inClass = false
    while (i < src.length) {
      const c = src[i]
      if (c === '\\') i += 2
      else if (c === '[') (inClass = true), i++
      else if (c === ']') (inClass = false), i++
      else if (c === '/' && !inClass) break
      else if (c === '\n') break
      else i++
    }
    i++
    while (/\w/.test(src[i] ?? '')) i++
  }

  function code(inExpr) {
    let depth = 0
    while (i < src.length) {
      const c = src[i]
      const next = src[i + 1]
      if (c === '/' && next === '/') {
        while (i < src.length && src[i] !== '\n') i++
      } else if (c === '/' && next === '*') {
        i = src.indexOf('*/', i + 2) + 2
        if (i < 2) i = src.length
      } else if (c === "'" || c === '"') {
        quoted(c)
        prev = 'x'
      } else if (c === '`') {
        template()
        prev = 'x'
      } else if (c === '/' && (BEFORE_REGEX.has(prev) || /\b(return|typeof|case|of|in)$/.test(src.slice(Math.max(0, i - 8), i).trimEnd()))) {
        regex()
        prev = 'x'
      } else if (c === '{') {
        depth++
        prev = c
        i++
      } else if (c === '}') {
        if (inExpr && depth === 0) return
        depth--
        prev = c
        i++
      } else {
        if (!/\s/.test(c)) prev = c
        i++
      }
    }
  }

  code(false)
  return out
}

const lineOf = (src, at) => src.slice(0, at).split('\n').length
const lineText = (src, at) => src.slice(src.lastIndexOf('\n', at) + 1, src.indexOf('\n', at) >>> 0)
// t( 바로 뒤에 오는 첫 글자인가
const isKey = (src, at) => /(^|[^\w.$])t\(\s*$/.test(src.slice(Math.max(0, at - 12), at))
const holes = (s) => new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))

for (const unit of units) {
  test(`번역: ${unit.name}`, async () => {
    assert.ok(existsSync(unit.dict), `${unit.name}: strings.js 가 없습니다`)
    const dicts = await import(pathToFileURL(unit.dict).href)
    const problems = []
    const seen = new Set() // 파일 어디서든 글자로 나온 것 (사전 열쇠가 쓰이는지 볼 때)

    for (const file of unit.files) {
      const src = readFileSync(file, 'utf8')
      const name = file.slice(ROOT.length + 1).replaceAll('\\', '/')
      for (const s of scan(src)) {
        seen.add(s.text)
        if (!HANGUL.test(s.text)) continue
        const where = `${name}:${lineOf(src, s.at)}`
        if (isKey(src, s.at)) {
          if (s.text.includes('${')) {
            problems.push(`${where} t() 원문에 \${} 를 넣지 말고 {이름} 자리와 값으로 넘기세요: ${s.text}`)
            continue
          }
          for (const lang of LANGS) {
            if (!(s.text in (dicts[lang] ?? {}))) problems.push(`${where} ${lang} 사전에 없음: '${s.text}'`)
          }
          continue
        }
        if (LANGS.every((lang) => s.text in (dicts[lang] ?? {}))) continue // 이름표처럼 ui 가 t(값) 으로 옮긴다
        if (/console\.|Error\(/.test(lineText(src, s.at))) continue // 개발용 글
        problems.push(`${where} 번역을 거치지 않는 글자: ${s.template ? '`' : "'"}${s.text.slice(0, 60)}`)
      }
    }

    for (const lang of LANGS) {
      for (const [ko, text] of Object.entries(dicts[lang] ?? {})) {
        if (!seen.has(ko)) problems.push(`${lang} 사전에만 있고 안 쓰는 원문: '${ko}'`)
        const vars = Object.fromEntries([...holes(ko)].map((k) => [k, 2]))
        const out = typeof text === 'function' ? text(vars) : text
        if (typeof out !== 'string') {
          problems.push(`${lang} '${ko}': 번역이 글자가 아닙니다`)
          continue
        }
        if (HANGUL.test(out)) problems.push(`${lang} '${ko}': 번역에 한국어가 남았습니다 → ${out}`)
        const extra = [...holes(typeof text === 'string' ? text : '')].filter((h) => !holes(ko).has(h))
        if (extra.length) problems.push(`${lang} '${ko}': 원문에 없는 자리 {${extra.join('}, {')}}`)
      }
    }
    assert.deepEqual(problems, [])
  })
}

// 게임 이름은 공용 사전(명예의 전당·공유 카드)·게임 사전(게임 화면)·페이지 공통 조각(첫 화면 목록)에 따로 번역된다 - 서로 같아야 한다
test('번역: 게임 이름이 사전마다 같다', async () => {
  const load = async (file) => (existsSync(file) ? import(pathToFileURL(file).href) : {})
  const shared = await load(join(ROOT, 'js', 'strings.js'))
  const games = await Promise.all(GAMES.map(async (g) => [`games/${g}/strings.js`, await load(join(ROOT, 'games', g, 'strings.js'))]))
  const problems = []
  for (const lang of LANGS) {
    const common = Object.fromEntries((await load(join(I18N, lang, 'common.mjs'))).default ?? [])
    const sources = [['js/strings.js', shared[lang] ?? {}], ...games.map(([where, d]) => [where, d[lang] ?? {}]), [`i18n/${lang}/common.mjs`, common]]
    const names = new Set([...Object.values(HALL).map((g) => g.name), ...sources.flatMap(([, d]) => Object.keys(d).filter((k) => /^봄날 [^{]+$/.test(k)))])
    for (const name of names) {
      const seen = sources.filter(([, d]) => typeof d[name] === 'string').map(([where, d]) => `${where} '${d[name]}'`)
      if (new Set(seen.map((x) => x.slice(x.indexOf("'")))).size > 1) problems.push(`${lang} '${name}': ${seen.join(' ≠ ')}`)
    }
  }
  assert.deepEqual(problems, [])
})

test('번역: 글자 읽개가 주석·정규식·중첩 글자를 가린다', () => {
  const src = "const a = /[\"']/g // '주석'\n/* `막힌` */ const b = `x${t('안')}y${`z${'깊이'}`}`; const c = 3 / 2 / 1; t(\"둘\")"
  const texts = scan(src).map((s) => s.text)
  assert.deepEqual(texts, ['안', '깊이', 'z${…}', 'x${…}y${…}', '둘'])
  assert.ok(isKey(src, src.indexOf("'안'")))
  assert.ok(!isKey(src, src.indexOf("'깊이'")))
})
