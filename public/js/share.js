// 판이 끝나면 내 기록을 이미지 한 장으로 만들어 공유한다 - 모든 게임이 같이 쓴다.
//
// 폰: 기기 공유 창(Web Share, 이미지 파일 포함)을 연다 → 인스타그램·틱톡·스레드·카카오톡 등 깔린 앱을 고른다.
// PC·공유 창이 없는 브라우저: 이미지를 미리 보여 주고 [이미지 저장] [스레드] [페이스북] [링크 복사].
//   스레드는 글쓰기 창(글+링크), 페이스북은 링크 공유 창만 열 수 있다 - 둘 다 이미지는 못 넘긴다.
//   인스타그램·틱톡은 웹에서 넘겨받는 주소 자체가 없어서(스토리 바로 올리기는 앱 전용), 저장한 뒤 앱에서 올리도록 안내한다.
// 이미지는 이 브라우저에서 그린다. 봄날웍스 서버로는 아무것도 보내지 않는다. 통계에는 'record_share' 이름 하나만.
//
// 쓰는 법 (게임 ui.js):
//   const share = createShare({ wrap: 판을 감싼 상자, game: t('봄날 물감 퍼즐'), path: '/games/pour/', onOpen })
//   game 은 이 페이지 언어로 옮긴 이름, path 는 한국어 주소 (영어 페이지면 /en/… 으로 알아서 바꾼다)
//   onOpen 은 (있으면) 단추를 누른 순간 불린다 - 저절로 다음 판으로 넘어가는 게임이 넘기기를 멈출 때 쓴다
//   판이 끝나면  share.show({ mode: 'expert', headline: '23단계 통과', detail: '62.4초 남기고 · 41번 부어서', shot: () => 판 캔버스 })
//   record.best 가 true 면(내 최고 기록) 자랑하는 문구, 아니면 도전하는 문구를 카드와 공유 글 첫 줄에 넣는다.
//   게임이 직접 주려면 record.taunt: '…' (예: 오늘의 판은 '같은 판이다' 쪽으로)
//   새 판을 열면 share.hide()
// shot 은 기록 카드 가운데 들어갈 게임 화면(캔버스, 또는 캔버스를 돌려주는 함수). 없으면 글자만 크게 그린다.
import { track } from './browser.js'
import { makeT, localPath } from './lang.js'
import * as dicts from './strings.js'

const t = makeT(dicts)

const SITE = 'https://play.bomnalworks.com'
const W = 1080 // 4:5 - 인스타 피드·스레드·틱톡 사진에 그대로 맞는다
const H = 1350
const FONT = 'Pretendard, "Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif'
// 브랜드 색 (brand/BRAND.md 3장). 카드는 다크 모드에서도 늘 밝은 바탕이다
const C = { ivory: '#F7F4ED', brown: '#514238', beige: '#ECE3D2', sage: '#5E6D52', ink: '#3A322C', muted: '#6B5F55', paper: '#FFFDF8', line: '#E4DACB' }

const symbol = new Image()
symbol.src = '/assets/bomnal-symbol.svg'
const symbolReady = symbol.decode?.().catch(() => {}) // 카드를 미리 그릴 때 로고가 빠지지 않게 기다린다

const modeName = (mode) => (mode === 'expert' ? t('전문가') : mode === 'daily' ? t('오늘의 판') : t('보통'))

// 카드에 크게 박는 한마디 - 보는 사람이 "나도 한 판?" 하게. 공유 글 첫 줄에도 같이 들어간다 (원문은 js/strings.js 에 번역이 있다)
const TAUNTS = {
  dare: ['덤벼 봐. 이 기록 넘을 수 있어?', '나보다 잘하면 인정한다', '한 판이면 된다고? 해 봐', '도전장 보냄. 받을 거지?', '이거 넘기면 진짜 고수', '너도 해 봐. 생각보다 어렵다'],
  best: ['이 구역 1등은 나!', '최고 기록 갱신. 따라올 테면 와 봐', '오늘 손이 좀 풀렸다. 덤벼 봐', '내 기록 깰 사람 손?'],
  expert: ['전문가 모드다. 덤빌 사람?', '전문가 모드로 이만큼. 따라올 수 있어?'],
}
const pick = (list) => t(list[Math.floor(Math.random() * list.length)])
export function tauntOf(record) {
  if (record.taunt) return record.taunt
  if (record.best) return pick(TAUNTS.best)
  if (record.mode === 'expert') return pick(TAUNTS.expert)
  return pick(TAUNTS.dare)
}

// 공유할 글 (스레드 글쓰기·공유 창에 같이 들어간다)
function shareText(game, record, url) {
  const what = [record.mode && record.mode !== 'normal' ? modeName(record.mode) : '', record.headline].filter(Boolean).join(' ')
  return `${record.dare}
${game} ${what}${record.detail ? ` (${record.detail})` : ''}
${url}`
}

function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath()
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r)
  else ctx.rect(x, y, w, h)
}

// 한 줄에 다 안 들어가면 글자를 줄여서 넣는다
function fitText(ctx, text, x, y, maxW, size, weight) {
  let s = size
  do {
    ctx.font = `${weight} ${s}px ${FONT}`
    if (ctx.measureText(text).width <= maxW) break
    s -= 2
  } while (s > 20)
  ctx.fillText(text, x, y)
}

// 기록 카드를 캔버스에 그린다
export function drawCard(game, record) {
  const cv = document.createElement('canvas')
  cv.width = W
  cv.height = H
  const ctx = cv.getContext('2d')
  ctx.fillStyle = C.ivory
  ctx.fillRect(0, 0, W, H)
  ctx.textBaseline = 'alphabetic'

  // 머리: 곰 심볼 + 오락실 이름
  if (symbol.complete && symbol.naturalWidth) ctx.drawImage(symbol, 72, 64, 76, 76)
  ctx.textAlign = 'left'
  ctx.fillStyle = C.brown
  ctx.font = `800 36px ${FONT}`
  ctx.fillText(t('봄날 운세 오락실'), 168, 102)
  ctx.fillStyle = C.muted
  ctx.font = `600 24px ${FONT}`
  ctx.fillText(t('봄날웍스 · 놀이'), 168, 136)

  // 게임 이름과 모드
  ctx.fillStyle = C.brown
  fitText(ctx, game, 72, 252, W - 144 - 220, 60, 800)
  const badge = modeName(record.mode)
  ctx.font = `700 32px ${FONT}`
  const bw = ctx.measureText(badge).width + 56
  rounded(ctx, W - 72 - bw, 204, bw, 64, 32)
  ctx.fillStyle = record.mode === 'expert' ? C.brown : C.beige
  ctx.fill()
  ctx.fillStyle = record.mode === 'expert' ? C.paper : C.brown
  ctx.textAlign = 'center'
  ctx.fillText(badge, W - 72 - bw / 2, 248)

  // 기록: 크게 (강조 숫자는 세이지)
  const shot = typeof record.shot === 'function' ? record.shot() : record.shot
  const hasShot = shot && shot.width > 0 && shot.height > 0
  const headY = hasShot ? 400 : 640
  ctx.textAlign = 'left'
  ctx.fillStyle = C.sage
  fitText(ctx, record.headline, 72, headY, W - 144, hasShot ? 104 : 140, 800)
  if (record.detail) {
    ctx.fillStyle = C.muted
    fitText(ctx, record.detail, 72, headY + (hasShot ? 64 : 90), W - 144, 40, 600)
  }

  // 게임 화면 (종이 카드 안에 모양 그대로 맞춘다)
  if (hasShot) {
    const box = { x: 72, y: 500, w: W - 144, h: 680 }
    rounded(ctx, box.x, box.y, box.w, box.h, 28)
    ctx.fillStyle = C.paper
    ctx.fill()
    ctx.strokeStyle = C.line
    ctx.lineWidth = 3
    ctx.stroke()
    const pad = 24
    const k = Math.min((box.w - pad * 2) / shot.width, (box.h - pad * 2) / shot.height)
    const sw = shot.width * k
    const sh = shot.height * k
    ctx.save()
    rounded(ctx, box.x + (box.w - sw) / 2, box.y + (box.h - sh) / 2, sw, sh, 18)
    ctx.clip()
    ctx.drawImage(shot, box.x + (box.w - sw) / 2, box.y + (box.h - sh) / 2, sw, sh)
    ctx.restore()
  }
  if (record.dare) drawDare(ctx, record.dare, hasShot ? 1110 : 860)

  // 발: 주소
  ctx.textAlign = 'center'
  ctx.fillStyle = C.brown
  ctx.font = `800 38px ${FONT}`
  ctx.fillText(SITE.replace('https://', ''), W / 2, H - 92)
  ctx.fillStyle = C.muted
  ctx.font = `500 26px ${FONT}`
  ctx.fillText(t('설치 없이 바로 한 판 · 내 기록 넘어 보기'), W / 2, H - 48)
  return cv
}

// 도발 한마디 딱지: 브라운 바탕에 아이보리 글자, 살짝 기울여 게임 화면 아래쪽에 겹친다
function drawDare(ctx, text, y) {
  ctx.save()
  ctx.translate(W / 2, y)
  ctx.rotate(-0.035)
  ctx.font = `800 52px ${FONT}`
  let size = 52
  while (ctx.measureText(text).width > W - 260 && size > 30) {
    size -= 2
    ctx.font = `800 ${size}px ${FONT}`
  }
  const w = ctx.measureText(text).width + 88
  const h = size + 52
  ctx.shadowColor = 'rgba(58, 50, 44, 0.28)'
  ctx.shadowBlur = 18
  ctx.shadowOffsetY = 6
  rounded(ctx, -w / 2, -h / 2, w, h, h / 2)
  ctx.fillStyle = C.brown
  ctx.fill()
  ctx.shadowColor = 'transparent'
  ctx.fillStyle = C.ivory
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 0, 3)
  ctx.restore()
}

const toBlob = (cv) => new Promise((ok, fail) => cv.toBlob((b) => (b ? ok(b) : fail(new Error('이미지를 못 만들었어요'))), 'image/png'))

// PC 등 공유 창이 없을 때 띄우는 창 (한 페이지에 하나)
let dialog = null
function fallbackDialog() {
  if (dialog) return dialog
  dialog = document.createElement('dialog')
  dialog.className = 'share-dialog'
  dialog.setAttribute('aria-labelledby', 'share-title')
  dialog.innerHTML = `
    <p class="share-title" id="share-title">${t('기록 공유')}</p>
    <img class="share-img" alt="${t('내 기록 이미지')}" width="1080" height="1350" />
    <p class="share-tip">${t('폰에서는 공유 창에서 인스타그램·스레드·페이스북·틱톡을 바로 고를 수 있습니다. PC 에서는 인스타그램·틱톡에 바로 올릴 수 없어, 이미지를 저장한 뒤 올려 주세요.')}</p>
    <div class="share-actions">
      <a class="share-save" download>${t('이미지 저장')}</a>
      <button type="button" class="plain share-copy">${t('링크 복사')}</button>
      <button type="button" class="plain share-threads">${t('스레드에 글쓰기')}</button>
      <button type="button" class="plain share-facebook">${t('페이스북에 링크')}</button>
      <button type="button" class="plain share-close">${t('닫기')}</button>
    </div>
    <p class="share-done" role="status" aria-live="polite"></p>`
  dialog.querySelector('.share-close').addEventListener('click', () => dialog.close())
  dialog.addEventListener('close', () => {
    const img = dialog.querySelector('.share-img')
    if (img.src.startsWith('blob:')) URL.revokeObjectURL(img.src)
    img.removeAttribute('src')
  })
  document.body.appendChild(dialog)
  return dialog
}

function openFallback({ blob, name, text, url }) {
  const d = fallbackDialog()
  const src = URL.createObjectURL(blob)
  d.querySelector('.share-img').src = src
  const save = d.querySelector('.share-save')
  save.href = src
  save.download = name
  const done = d.querySelector('.share-done')
  done.textContent = ''
  d.querySelector('.share-threads').onclick = () => {
    window.open(`https://www.threads.net/intent/post?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
  }
  d.querySelector('.share-facebook').onclick = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank', 'noopener')
  }
  d.querySelector('.share-copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(`${text.split('\n')[0]}\n${url}`)
      done.textContent = t('링크를 복사했어요.')
    } catch {
      done.textContent = url
    }
  }
  if (!d.open) d.showModal()
}

/**
 * 판 위에 '기록 공유' 단추를 붙인다.
 * wrap: 판을 감싼 상자 (단추가 그 안 아래쪽에 뜬다), game: 게임 이름, path: 게임 주소 (/games/pour/),
 * onOpen: 단추를 누른 순간 부를 함수 (없어도 된다)
 */
export function createShare({ wrap, game, path, onOpen }) {
  const url = SITE + localPath(path)
  if (getComputedStyle(wrap).position === 'static') wrap.style.position = 'relative' // 단추가 상자 안에 뜨게
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'primary share-btn'
  btn.textContent = t('기록 공유')
  btn.hidden = true
  wrap.appendChild(btn)
  const name = `bomnal-${path.split('/').filter(Boolean).pop() ?? 'play'}-record.png`
  let record = null
  let card = null // 미리 만든 카드 { blob, file, text } - 누르자마자 공유 창을 열려고 (아래 prepare)
  let making = null // 만드는 중인 Promise
  let round = 0 // show·hide 마다 1씩 - 늦게 끝난 카드가 다음 판 기록에 붙지 않게
  let busy = false

  // 카드 이미지를 만든다. 폰 브라우저는 '누른 동작'이 잠깐만 이어져서, 누른 뒤에 PNG 를 만들며 기다리면
  // 공유 창이 막힐 수 있다(예전 iOS Safari 등). 그래서 단추가 뜰 때 쉬는 틈에 미리 만들어 둔다
  function prepare() {
    const r = round
    const rec = record
    const p = Promise.resolve(symbolReady).then(() => toBlob(drawCard(game, rec))).then((blob) => {
      const made = { blob, file: new File([blob], name, { type: 'image/png' }), text: shareText(game, rec, url) }
      if (r === round) card = made
      return made
    })
    making = p
    p.catch(() => {
      if (making === p) making = null // 못 만들면 누를 때 다시 해 본다
    })
    return p
  }

  async function share({ blob, file, text }) {
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text, title: game })
        return
      } catch (err) {
        if (err?.name === 'AbortError') return // 공유 창을 닫았다
        // 그 밖의 실패(권한·앱 문제)는 아래 창으로
      }
    }
    openFallback({ blob, name, text, url })
  }

  btn.addEventListener('pointerdown', (e) => e.stopPropagation()) // 판을 누른 것으로 치지 않게
  btn.addEventListener('click', async (e) => {
    e.stopPropagation()
    if (!record || busy) return
    busy = true
    onOpen?.()
    track('record_share')
    try {
      // 미리 만든 카드가 있으면 기다리지 않고 바로 공유 창을 연다
      await share(card ?? (await (making ?? prepare())))
    } catch {
      /* 이미지를 못 만들면 조용히 넘어간다 */
    } finally {
      busy = false
    }
  })

  return {
    /** 판이 끝났다 - 단추를 보인다 */
    show(next) {
      round += 1
      record = { ...next, dare: tauntOf(next) }
      card = null
      making = null
      btn.hidden = false
      const r = round
      ;(window.requestIdleCallback ?? setTimeout)(() => r === round && !making && prepare())
    },
    /** 새 판 - 단추를 숨긴다 */
    hide() {
      round += 1
      record = null
      card = null
      making = null
      btn.hidden = true
    },
    get shown() {
      return !btn.hidden
    },
  }
}
