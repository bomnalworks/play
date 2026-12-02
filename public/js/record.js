// 내 전적 - 점수가 없어 명예의 전당이 없는 게임(리버시·틱택토)이 난이도별 승·무·패와 연승을 남기고 보여 준다.
// 이 브라우저(localStorage)에만 남고 서버로는 아무것도 보내지 않는다.
//
// 페이지에 #record-here 자리(또는 anchor 로 넘긴 id)가 있으면 거기에 난이도별 표를 그린다.
// 보통·전문가처럼 전적을 둘로 나누는 게임은 저장 이름·자리·제목을 달리해 두 번 만든다.
// 저장 모양: { 난이도: { w, d, l, streak(지금 연승), best(최고 연승) } } - 예전 저장(w·d·l 만)도 그대로 읽는다.
import { store } from './browser.js'
import { makeT } from './lang.js'
import * as dicts from './strings.js'

const t = makeT(dicts)

const ANCHOR = 'record-here'
const RESULTS = ['w', 'd', 'l']

const count = (v) => (Number.isInteger(v) && v >= 0 ? v : 0)
const tidy = (rec) => {
  const r = rec && typeof rec === 'object' ? rec : {} // 망가진 저장값(null·글자)은 빈 전적으로
  return { w: count(r.w), d: count(r.d), l: count(r.l), streak: count(r.streak), best: count(r.best) }
}
const games = (rec) => rec.w + rec.d + rec.l
// 승률은 비긴 판을 뺀 승패 판만으로 센다 (틱택토 고급처럼 비기는 게 대부분인 난이도에서 0% 로 보이지 않게)
const rate = (rec) => (rec.w + rec.l ? `${Math.round((rec.w * 100) / (rec.w + rec.l))}%` : '-')
// "12전 8승 1무 3패" (비기거나 진 판이 없으면 그 말은 뺀다). 한 판도 안 했으면 빈 글자
const tally = (rec) => {
  if (!games(rec)) return ''
  const parts = [t('{n}승', { n: rec.w }), rec.d && t('{n}무', { n: rec.d }), rec.l && t('{n}패', { n: rec.l })]
  return `${t('{n}전', { n: games(rec) })} ${parts.filter(Boolean).join(' ')}`
}
const streakNow = (rec) => (rec.streak >= 2 ? t('{n}연승 중', { n: rec.streak }) : '')
// "3연승 중 · 최고 5연승" - 연승은 2판부터 연승이라 부른다
const streakText = (rec) => {
  const best = rec.best >= 2 ? t('최고 {n}연승', { n: rec.best }) : ''
  return [streakNow(rec), best].filter(Boolean).join(' · ') || '-'
}

/**
 * storeKey: 이 게임의 전적 저장 이름, levels: [난이도 값], names: { 난이도: 보이는 이름 }
 * options.anchor: 표를 그릴 자리 id (기본 record-here), options.title: 표 제목 (기본 '내 전적')
 * add(level, 'w'|'d'|'l') 로 한 판을 넣고, quit(level) 은 끝내지 않고 버린 판 (전적에는 안 넣고 연승만 끊는다), show(level) 은 표에서 그 난이도를 짚고 판 아래에 쓸 한 줄 요약을 돌려준다.
 * streak(level) 은 그 난이도의 지금 연승 수, summary(level) 은 난이도 이름 없는 한 줄 (표를 건드리지 않는다).
 */
export function createRecord(storeKey, levels, names, { anchor: anchorId = ANCHOR, title = t('내 전적') } = {}) {
  const raw = store.read(storeKey, {})
  const data = Object.fromEntries(levels.map((level) => [level, tidy(raw?.[level])]))
  let current = levels[0]

  const anchor = globalThis.document?.getElementById(anchorId) // 화면 없이(테스트) 불러도 기록 계산은 된다
  let body = null
  if (anchor) {
    const card = document.createElement('section')
    card.className = 'card record'
    card.innerHTML = `<h2></h2>
      <table class="record-table">
        <thead><tr><th scope="col">${t('난이도')}</th><th scope="col">${t('전적')}</th><th scope="col">${t('승률')}</th><th scope="col">${t('연승')}</th></tr></thead>
        <tbody></tbody>
      </table>
      <p class="small">${t('이 브라우저에만 남습니다. 승률은 비긴 판을 빼고 셉니다. 연승은 지거나 비기거나, 판 도중에 새 판을 열면 끊깁니다.')}</p>`
    card.querySelector('h2').textContent = title
    anchor.appendChild(card)
    body = card.querySelector('tbody')
  }

  function draw() {
    if (!body) return
    body.replaceChildren(
      ...levels.map((level) => {
        const rec = data[level]
        const tr = document.createElement('tr')
        if (level === current) tr.className = 'on'
        const cells = [names[level], tally(rec) || '-', rate(rec), streakText(rec)] // 모두 글자
        cells.forEach((text, i) => {
          const td = document.createElement(i ? 'td' : 'th')
          if (!i) td.scope = 'row'
          td.textContent = text
          tr.appendChild(td)
        })
        return tr
      }),
    )
  }

  function add(level, result) {
    const rec = data[level]
    if (!rec || !RESULTS.includes(result)) return
    rec[result]++
    rec.streak = result === 'w' ? rec.streak + 1 : 0
    rec.best = Math.max(rec.best, rec.streak)
    store.write(storeKey, data)
    draw()
  }

  // "12전 9승 2무 1패 · 3연승 중" - 난이도 이름 없이 (공유 카드 등). 한 판도 안 했으면 빈 글자
  function summary(level) {
    const rec = data[level]
    if (!rec || !games(rec)) return ''
    return [tally(rec), streakNow(rec)].filter(Boolean).join(' · ')
  }

  function line(level) {
    const sum = summary(level)
    return sum ? `${names[level]} ${sum}` : t('{level} - 아직 전적이 없어요', { level: names[level] })
  }

  // 지는 판을 새 판으로 버려 연승을 지키지 못하게 - 패로 세지는 않는다
  function quit(level) {
    const rec = data[level]
    if (!rec || !rec.streak) return
    rec.streak = 0
    store.write(storeKey, data)
    draw()
  }

  // 화면을 그릴 때마다 불러도 되게, 표는 난이도가 바뀔 때만 다시 그린다
  function show(level) {
    if (level !== current) {
      current = level
      draw()
    }
    return line(level)
  }

  const streak = (level) => data[level]?.streak ?? 0

  draw()
  return { add, quit, show, streak, summary }
}
