// 봄날 나사 풀기 - 규칙과 판 만들기 (화면이 없다. 테스트와 ui.js 가 같이 쓴다)
//
// 판: 겹쳐 놓은 판(막대·원판·네모판) 위에 색 나사가 박혀 있다. 위에 다른 판이 덮고 있는 나사는 못 뺀다.
// 나사를 빼면 같은 색 공구함(위에 둘)으로, 맞는 공구함이 없으면 받침(빈칸 다섯)으로 간다.
// 공구함은 세 개가 차면 닫히고 다음 공구함이 온다. 받침에 있던 같은 색 나사는 새 공구함으로 저절로 옮겨 간다.
// 판에 나사가 하나도 안 남으면 판이 떨어진다. 나사를 다 빼면 통과. 받침이 꽉 차고 뺄 나사가 없으면 막힌다.
//
// 같은 단계는 누구에게나 같은 판이다 (단계 번호로 만든다). 판을 낼 때 끝까지 풀리는 순서가 있는지 확인한다.

export const PER_BOX = 3 // 공구함 하나에 들어가는 나사
export const BOXES = 2 // 위에 열려 있는 공구함 수
export const TRAY = 5 // 받침 칸 (받침 더하기로 하나 더)
export const R = 13 // 나사 머리 반지름 (판 좌표)
export const FW = 336 // 판 자리 폭·높이 (판 좌표, 화면이 둘레에 옮겨 그린다)
export const FH = 420
export const MAX_LEVEL = 9999
export const MAX_COLORS = 8

const GAP = R * 2.35 // 나사끼리 떨어져야 하는 거리 (머리가 겹쳐 보이지 않게)
const INSET = R + 5 // 나사가 판 가장자리에서 들어와 있는 거리
const COVER = R * 0.55 // 위 판 가장자리가 나사 중심에서 이만큼 안쪽까지 오면 가린 것으로 친다

/* ---------- 정해진 난수 (단계 번호 → 늘 같은 판) ---------- */

function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const seedOf = (level, attempt) => (Math.imul(level, 2654435761) ^ Math.imul(attempt + 1, 40503) ^ 0x5eed) >>> 0

/* ---------- 단계 규칙 ---------- */

// 공구함 수: 4개(나사 12개)에서 시작해 18단계부터 14개(나사 42개). 폰 화면에서 나사가 너무 작아지지 않는 만큼까지만
const groupsOf = (L) => Math.min(4 + Math.floor((L - 1) * 0.6), 14)

/**
 * 단계마다 바뀌는 것. 화면이 앞 단계와 견줘 '이 단계부터' 알림을 만든다.
 * groups: 공구함 수 (나사 = groups × 3), colors: 나사 색 수, plates: 판 수,
 * spread: 풀리는 순서에서 색이 얼마나 흩어져 있나, room: 그 순서대로 할 때 받침에 쌓여도 되는 수 (작을수록 쉬운 판),
 * undos·extra: 단계마다 주는 되돌리기·받침 더하기
 */
export function levelSpec(level) {
  const L = Math.max(1, Math.min(MAX_LEVEL, Math.floor(level) || 1))
  return {
    level: L,
    groups: groupsOf(L),
    colors: Math.min(3 + Math.floor(L / 3), MAX_COLORS),
    plates: Math.min(Math.max(3 + Math.floor(L * 0.5), Math.ceil((groupsOf(L) * PER_BOX) / 2.6)), 18),
    spread: Math.min(1 + Math.floor(L / 3), 8),
    room: L < 4 ? 1 : L < 12 ? 2 : L < 25 ? 3 : 4,
    undos: L < 30 ? 3 : L < 60 ? 2 : 1,
    extra: L < 50 ? 1 : 0,
  }
}

/* ---------- 판 모양 ---------- */
// 판 하나: { kind: 'bar'|'disc'|'box', x, y (가운데), a (기울기), hl, ht (막대: 반 길이·반 두께) | r (원판) | hw, hh (네모판 반 폭·높이), tint }

/** 점 (px, py) 에서 판 가장자리까지 거리 - 안쪽이면 음수 */
export function edgeDist(p, px, py) {
  const dx = px - p.x
  const dy = py - p.y
  if (p.kind === 'disc') return Math.hypot(dx, dy) - p.r
  const c = Math.cos(-p.a)
  const s = Math.sin(-p.a)
  const lx = dx * c - dy * s
  const ly = dx * s + dy * c
  if (p.kind === 'bar') {
    // 양 끝이 둥근 막대 (캡슐)
    const qx = Math.max(Math.abs(lx) - (p.hl - p.ht), 0)
    return Math.hypot(qx, ly) - p.ht
  }
  // 모서리가 둥근 네모 (둥글기 14)
  const rr = 14
  const qx = Math.abs(lx) - (p.hw - rr)
  const qy = Math.abs(ly) - (p.hh - rr)
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rr
}

// 판이 판 자리 안에 다 들어가나 (둘레를 몇 점 찍어 본다)
function inside(p) {
  const m = 4
  const ext = p.kind === 'disc' ? [[p.r, 0]] : p.kind === 'bar' ? [[p.hl, p.ht]] : [[p.hw, p.hh]]
  if (p.kind === 'disc') return p.x - p.r >= m && p.x + p.r <= FW - m && p.y - p.r >= m && p.y + p.r <= FH - m
  const [hx, hy] = ext[0]
  const c = Math.cos(p.a)
  const s = Math.sin(p.a)
  for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    // 막대는 끝이 둥글어 모서리 점보다 안쪽이지만, 넉넉히 모서리로 본다
    const x = p.x + sx * hx * c - sy * hy * s
    const y = p.y + sx * hx * s + sy * hy * c
    if (x < m || x > FW - m || y < m || y > FH - m) return false
  }
  return true
}

function makePlate(rnd) {
  const roll = rnd()
  const kind = roll < 0.5 ? 'bar' : roll < 0.75 ? 'disc' : 'box'
  // 가운데 쪽으로 모이게 (두 난수 평균)
  const x = FW * (0.12 + 0.76 * (rnd() + rnd()) / 2)
  const y = FH * (0.1 + 0.8 * (rnd() + rnd()) / 2)
  const a = kind === 'disc' ? 0 : (rnd() - 0.5) * Math.PI
  const tint = Math.floor(rnd() * 6)
  if (kind === 'bar') return { kind, x, y, a, hl: 55 + rnd() * 75, ht: 22 + rnd() * 6, tint }
  if (kind === 'disc') return { kind, x, y, a, r: 42 + rnd() * 36, tint }
  return { kind, x, y, a: a * 0.5, hw: 40 + rnd() * 34, hh: 34 + rnd() * 26, tint }
}

// 판 안에서 나사를 박을 만한 자리 (여러 개 뽑아 두고 섞어서 쓴다)
function spots(p, rnd) {
  const out = []
  const c = Math.cos(p.a)
  const s = Math.sin(p.a)
  const at = (lx, ly) => ({ x: p.x + lx * c - ly * s, y: p.y + lx * s + ly * c })
  if (p.kind === 'bar') {
    const len = (p.hl - INSET) * 2
    const n = Math.max(1, Math.floor(len / GAP) + 1)
    for (let i = 0; i < n; i++) out.push(at(n === 1 ? 0 : -len / 2 + (len * i) / (n - 1), 0))
  } else {
    for (let i = 0; i < 90; i++) {
      const lx = (rnd() * 2 - 1) * (p.kind === 'disc' ? p.r : p.hw)
      const ly = (rnd() * 2 - 1) * (p.kind === 'disc' ? p.r : p.hh)
      out.push(at(lx, ly))
    }
  }
  return out.filter((q) => edgeDist(p, q.x, q.y) <= -INSET + 0.01)
}

/* ---------- 가림 ---------- */

/** 나사 i 를 위 판(살아 있는 것)이 덮고 있나 */
export function covered(g, i) {
  const sc = g.screws[i]
  for (let k = sc.plate + 1; k < g.plates.length; k++) {
    if (g.plates[k].gone) continue
    if (edgeDist(g.plates[k], sc.x, sc.y) < COVER) return true
  }
  return false
}

/** 지금 뺄 수 있는 나사 (안 뺐고, 가리지 않은 것) */
export const freeScrews = (g) => g.screws.map((_, i) => i).filter((i) => !g.screws[i].out && !covered(g, i))

/* ---------- 판 만들기 ---------- */

// 판 모양과 나사 자리. 색은 아직 없다
function layout(spec, rnd) {
  const target = spec.groups * PER_BOX
  const plates = []
  for (let tries = 0; plates.length < spec.plates && tries < spec.plates * 30; tries++) {
    const p = makePlate(rnd)
    if (inside(p)) plates.push(p)
  }
  if (plates.length < Math.min(3, spec.plates)) return null
  const screws = []
  const pool = plates.map((p) => shuffle(spots(p, rnd), rnd))
  const cap = plates.map((p) => (p.kind === 'bar' ? 5 : p.kind === 'disc' ? 5 : 6))
  const count = plates.map(() => 0)
  // 판마다 돌아가며 하나씩 박는다 (한 판에 몰리지 않게)
  let progress = true
  while (screws.length < target && progress) {
    progress = false
    for (let k = 0; k < plates.length && screws.length < target; k++) {
      if (count[k] >= cap[k]) continue
      while (pool[k].length) {
        const q = pool[k].pop()
        if (screws.every((o) => Math.hypot(o.x - q.x, o.y - q.y) >= GAP)) {
          screws.push({ x: q.x, y: q.y, plate: k })
          count[k] += 1
          progress = true
          break
        }
      }
    }
  }
  // 모자라면 판을 몇 장 더 얹어 가며 채운다
  for (let more = 0; screws.length < target && more < 60; more++) {
    const p = makePlate(rnd)
    if (!inside(p)) continue
    const k = plates.push(p) - 1
    const spotsK = shuffle(spots(p, rnd), rnd)
    count[k] = 0
    for (const q of spotsK) {
      if (screws.length >= target || count[k] >= 4) break
      if (screws.every((o) => Math.hypot(o.x - q.x, o.y - q.y) >= GAP)) {
        screws.push({ x: q.x, y: q.y, plate: k })
        count[k] += 1
      }
    }
  }
  if (screws.length < target) return null
  // 나사가 하나도 없는 판은 뺀다 (붙들 게 없다) - 번호가 바뀌니 나사의 판 번호도 고친다
  const keep = plates.map((_, k) => count[k] > 0)
  const remap = []
  let j = 0
  for (let k = 0; k < plates.length; k++) if (keep[k]) remap[k] = j++
  return {
    plates: plates.filter((_, k) => keep[k]),
    screws: screws.map((sc) => ({ ...sc, plate: remap[sc.plate] })),
  }
}

function shuffle(list, rnd) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

// 위에서부터 아무 순서로 다 빼 본다 - 맨 위 판의 나사는 늘 뺄 수 있으니 이 순서는 언제나 끝까지 간다
function removalOrder(shape, rnd) {
  const g = { plates: shape.plates.map((p) => ({ ...p, gone: false })), screws: shape.screws.map((s) => ({ ...s, out: false })) }
  const left = g.plates.map(() => 0)
  for (const sc of g.screws) left[sc.plate] += 1
  const order = []
  while (order.length < g.screws.length) {
    const free = freeScrews(g)
    if (!free.length) return null // 일어나지 않지만 혹시
    const i = free[Math.floor(rnd() * free.length)]
    g.screws[i].out = true
    order.push(i)
    if (--left[g.screws[i].plate] === 0) g.plates[g.screws[i].plate].gone = true
  }
  return order
}

/**
 * 색 순서(뺄 차례대로의 색)를 공구함·받침 규칙대로 따라가 본다.
 * 받침에 가장 많이 쌓인 수를 돌려준다 (받침 칸을 넘기면 Infinity)
 */
export function trayPeak(colors, queue, tray = TRAY) {
  const boxes = []
  let qi = 0
  const open = () => {
    while (boxes.length < BOXES && qi < queue.length) boxes.push({ color: queue[qi++], n: 0 })
  }
  open()
  const held = []
  let peak = 0
  const settle = (b) => {
    // 찬 공구함은 닫고 다음 공구함을 열어 받침에서 같은 색을 끌어온다 (끌어와서 또 차면 되풀이)
    while (boxes[b] && boxes[b].n === PER_BOX) {
      boxes[b] = qi < queue.length ? { color: queue[qi++], n: 0 } : null
      if (!boxes[b]) break
      for (let h = held.length - 1; h >= 0 && boxes[b].n < PER_BOX; h--) {
        if (held[h] === boxes[b].color) {
          held.splice(h, 1)
          boxes[b].n += 1
        }
      }
    }
  }
  for (const c of colors) {
    const b = boxes.findIndex((x) => x && x.color === c && x.n < PER_BOX)
    if (b >= 0) {
      boxes[b].n += 1
      settle(b)
    } else {
      held.push(c)
      peak = Math.max(peak, held.length)
      if (held.length > tray) return Infinity
    }
  }
  return peak
}

/**
 * 단계 판을 만든다: { plates, screws: [{ x, y, plate, color }], queue: 공구함 색 차례, order: 끝까지 풀리는 순서 하나 }
 * 같은 단계는 늘 같은 판이다. 가린 나사가 넉넉한 판을 고르고, 위 순서대로 하면 받침이 spec.room 칸 넘게 차지 않는다.
 */
const made = new Map()
export function generate(level) {
  const spec = levelSpec(level)
  if (made.has(spec.level)) return made.get(spec.level)
  let best = null
  for (let attempt = 0; attempt < 400 && !best; attempt++) {
    // 끝내 못 만들면 (일어나지 않아야 하지만) 공구함을 하나씩 줄여 본다
    if (attempt >= 300) spec.groups = Math.max(4, spec.groups - 1)
    const rnd = mulberry32(seedOf(spec.level, attempt))
    const shape = layout(spec, rnd)
    if (!shape) continue
    // 처음부터 가린 나사가 적당히 있어야 판다운 판 (1단계는 몇 개만)
    const g0 = { plates: shape.plates.map((p) => ({ ...p, gone: false })), screws: shape.screws.map((s) => ({ ...s, out: false })) }
    const hidden = shape.screws.length - freeScrews(g0).length
    const want = Math.min(0.45, 0.15 + spec.level * 0.02) * shape.screws.length
    if (hidden < want && attempt < 250) continue
    const order = removalOrder(shape, rnd)
    if (!order) continue
    const board = paint(spec, shape, order, rnd)
    if (!board) continue
    best = board
  }
  if (!best) throw new Error(`screws: level ${spec.level} board failed`)
  made.set(spec.level, best)
  if (made.size > 8) made.delete(made.keys().next().value)
  return best
}

// 색 칠하기: 공구함 색 차례를 정하고, 풀리는 순서를 따라 공구함마다 세 개씩 나누되 spread 만큼 흩는다
function paint(spec, shape, order, rnd) {
  const groups = spec.groups
  const queue = []
  for (let j = 0; j < groups; j++) {
    let c
    do c = Math.floor(rnd() * spec.colors)
    while (spec.colors > 1 && c === queue[j - 1])
    queue.push(c)
  }
  // 처음 몇 상자는 색이 다 나오게 (앞 단계에서 한 색만 나오지 않게)
  for (let j = 0; j < Math.min(groups, spec.colors); j++) if (!queue.includes(j)) queue[groups - 1 - j] = j
  for (let tries = 0; tries < 60; tries++) {
    const spread = tries < 50 ? spec.spread : 0 // 끝내 안 되면 흩지 않는다 (그 순서는 받침을 안 쓴다)
    const seq = queue.flatMap((c) => [c, c, c])
    for (let i = 0; i < seq.length; i++) {
      const j = Math.min(seq.length - 1, i + Math.floor(rnd() * (spread + 1)))
      ;[seq[i], seq[j]] = [seq[j], seq[i]]
    }
    if (trayPeak(seq, queue) > spec.room) continue
    const colors = new Array(order.length)
    order.forEach((screw, i) => (colors[screw] = seq[i]))
    return {
      plates: shape.plates,
      screws: shape.screws.map((s, i) => ({ ...s, color: colors[i] })),
      queue,
      order,
    }
  }
  return null
}

/* ---------- 놀이 ---------- */

/** 새 판 (단계 번호로) */
export function createGame(level) {
  const spec = levelSpec(level)
  const board = generate(spec.level)
  const g = {
    level: spec.level,
    colors: spec.colors,
    plates: board.plates.map((p) => ({ ...p, gone: false })),
    screws: board.screws.map((s) => ({ ...s, out: false })),
    queue: board.queue.slice(),
    qi: 0,
    gen: 0, // 공구함마다 붙는 번호 (화면이 움직임을 맞출 때 쓴다)
    boxes: [],
    tray: new Array(TRAY).fill(null),
    moves: 0,
    undos: spec.undos,
    maxUndos: spec.undos,
    extra: spec.extra,
    added: 0,
    history: [],
    won: false,
    stuck: false,
    over: false, // 전문가 모드에서 시간이 다 됐다
  }
  for (let b = 0; b < BOXES; b++) g.boxes.push(nextBox(g))
  return g
}

export const restart = (g) => createGame(g.level)

function nextBox(g) {
  if (g.qi >= g.queue.length) return null
  return { color: g.queue[g.qi++], n: 0, gen: ++g.gen }
}

// 되돌리기용 - 바뀌는 것만 담는다
function state(g) {
  return {
    out: g.screws.map((s) => s.out),
    gone: g.plates.map((p) => p.gone),
    qi: g.qi,
    gen: g.gen,
    boxes: g.boxes.map((b) => (b ? { ...b } : null)),
    tray: g.tray.slice(),
    moves: g.moves,
  }
}
function apply(g, s) {
  s.out.forEach((v, i) => (g.screws[i].out = v))
  s.gone.forEach((v, k) => (g.plates[k].gone = v))
  g.qi = s.qi
  g.gen = s.gen
  g.boxes = s.boxes.map((b) => (b ? { ...b } : null))
  // 받침 더하기로 늘린 칸은 되돌려도 그대로 둔다
  const len = Math.max(g.tray.length, s.tray.length)
  g.tray = Array.from({ length: len }, (_, k) => s.tray[k] ?? null)
  g.moves = s.moves
}

/** 이 나사가 갈 곳: { box } | { slot } | null (받침이 꽉 찼다) */
export function destination(g, i) {
  const c = g.screws[i].color
  const box = g.boxes.findIndex((b) => b && b.color === c && b.n < PER_BOX)
  if (box >= 0) return { box }
  const slot = g.tray.indexOf(null)
  return slot >= 0 ? { slot } : null
}

/**
 * 나사 i 를 뺀다.
 * 못 빼면 { ok: false, why: 'covered'|'full'|'done' }.
 * 빼면 { ok: true, events } - 화면이 움직임을 차례로 그린다:
 *   { kind: 'box', box, gen, at, color } 공구함 칸으로 · { kind: 'tray', slot, color } 받침으로 · { kind: 'plate', plate } 판이 떨어진다
 *   { kind: 'done', box, gen, color } 공구함이 닫힌다 (다음 공구함은 gen 이 새로 붙는다) · { kind: 'open', box, gen, color } 새 공구함이 온다
 *   { kind: 'pull', slot, box, gen, at, color } 받침에서 공구함으로
 */
export function unscrew(g, i) {
  if (g.won || g.over) return { ok: false, why: 'done' }
  const sc = g.screws[i]
  if (!sc || sc.out) return { ok: false, why: 'done' }
  if (covered(g, i)) return { ok: false, why: 'covered' }
  const to = destination(g, i)
  if (!to) return { ok: false, why: 'full' }
  g.history.push(state(g))
  if (g.history.length > 60) g.history.shift()
  sc.out = true
  g.moves += 1
  const events = []
  // 판이 비면 떨어진다 (나사가 빠지는 순간)
  if (g.screws.every((s) => s.plate !== sc.plate || s.out)) {
    g.plates[sc.plate].gone = true
    events.push({ kind: 'plate', plate: sc.plate })
  }
  if ('box' in to) {
    const b = g.boxes[to.box]
    events.push({ kind: 'box', box: to.box, gen: b.gen, at: b.n, color: sc.color })
    b.n += 1
    settle(g, to.box, events)
  } else {
    g.tray[to.slot] = sc.color
    events.push({ kind: 'tray', slot: to.slot, color: sc.color })
  }
  g.won = g.screws.every((s) => s.out) && g.tray.every((c) => c === null)
  g.stuck = !g.won && !hasMove(g)
  return { ok: true, events }
}

function settle(g, b, events) {
  while (g.boxes[b] && g.boxes[b].n === PER_BOX) {
    const old = g.boxes[b]
    events.push({ kind: 'done', box: b, gen: old.gen, color: old.color })
    g.boxes[b] = nextBox(g)
    const nb = g.boxes[b]
    if (!nb) break
    events.push({ kind: 'open', box: b, gen: nb.gen, color: nb.color })
    for (let s = 0; s < g.tray.length && nb.n < PER_BOX; s++) {
      if (g.tray[s] !== nb.color) continue
      g.tray[s] = null
      events.push({ kind: 'pull', slot: s, box: b, gen: nb.gen, at: nb.n, color: nb.color })
      nb.n += 1
    }
  }
}

/** 뺄 수 있는 나사가 하나라도 있나 (받침이 꽉 찼으면 공구함 색과 맞는 나사만 뺄 수 있다) */
export function hasMove(g) {
  const free = freeScrews(g)
  if (!free.length) return false
  if (g.tray.includes(null)) return true
  return free.some((i) => destination(g, i))
}

/** 한 수 되돌린다. 되돌렸으면 true */
export function undo(g) {
  if (g.won || g.over || g.undos <= 0 || !g.history.length) return false
  apply(g, g.history.pop())
  g.undos -= 1
  g.stuck = !hasMove(g)
  return true
}

/** 받침 칸을 하나 늘린다. 늘렸으면 true */
export function addSlot(g) {
  if (g.won || g.over || g.extra <= 0) return false
  g.tray.push(null)
  g.extra -= 1
  g.added += 1
  g.stuck = !hasMove(g)
  return true
}

/* ---------- 전문가 모드: 시간 제한 ---------- */

// 나사 하나에 2.6초로 시작해 단계마다 1%씩 줄고, 1.5초 밑으로는 안 내려간다
export const BASE_PER_SCREW = 2.6
export const MIN_PER_SCREW = 1.5
export const secondsPerScrew = (level) => Math.max(MIN_PER_SCREW, BASE_PER_SCREW * 0.99 ** (levelSpec(level).level - 1))
/** 이 단계 제한 시간 (초, 정수). 판을 보는 데 드는 몇 초를 더 준다 */
export const timeLimit = (level) => Math.round(8 + levelSpec(level).groups * PER_BOX * secondsPerScrew(level))
/** 공구함 하나를 채울 때마다 더 받는 시간 (초) */
export const BOX_BONUS = 1.5

/** 시간이 다 됐다. 바꿨으면 true */
export function expire(g) {
  if (g.won || g.over) return false
  g.over = true
  return true
}

/* ---------- 저장 ---------- */

/** 보통 모드에서 하던 판을 남긴다 (이 브라우저) */
export function snapshot(g) {
  return { v: 1, level: g.level, ...state(g), undos: g.undos, extra: g.extra, added: g.added }
}
/** 이 단계를 처음부터 */
export const freshSnapshot = (level) => ({ v: 1, level })

/** 남긴 판을 되살린다. 맞지 않으면(판 만드는 법이 바뀐 경우 등) null */
export function restore(saved) {
  if (!saved || saved.v !== 1 || !Number.isInteger(saved.level) || saved.level < 1 || saved.level > MAX_LEVEL) return null
  const g = createGame(saved.level)
  if (!Array.isArray(saved.out)) return g
  try {
    if (saved.out.length !== g.screws.length || saved.gone.length !== g.plates.length) return null
    if (!Array.isArray(saved.tray) || saved.tray.length < TRAY || saved.tray.length > TRAY + 3) return null
    apply(g, saved)
    g.undos = Math.max(0, Math.min(g.maxUndos, saved.undos | 0))
    g.extra = Math.max(0, saved.extra | 0)
    g.added = Math.max(0, saved.added | 0)
    // 숫자가 서로 맞는지: 뺀 나사 = 공구함(닫힌 것 포함) + 받침
    const outN = g.screws.filter((s) => s.out).length
    const closed = (g.qi - g.boxes.filter(Boolean).length) * PER_BOX
    const inBoxes = g.boxes.reduce((n, b) => n + (b ? b.n : 0), 0)
    const held = g.tray.filter((c) => c !== null).length
    if (outN !== closed + inBoxes + held) return null
    g.won = g.screws.every((s) => s.out) && held === 0
    g.stuck = !g.won && !hasMove(g)
    return g
  } catch {
    return null
  }
}

/** 다음 단계 판을 쉬는 틈에 미리 만들어 둔다 */
export function prepare(level) {
  if (level >= 1 && level <= MAX_LEVEL) generate(level)
}
