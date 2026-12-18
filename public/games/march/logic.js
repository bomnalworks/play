// 봄날 숫자 행진 - 판 만들기와 한 걸음씩 움직이기 (그림 없이, 검사할 수 있게). 그림·소리는 ui.js
//
// 부대는 저절로 앞으로 걷고 쏜다. 길은 왼쪽·오른쪽 두 칸으로 갈린다.
//  - 갈림길: 두 칸에 하나씩 '+k 문 줄'(지날 때마다 +k), '+v 문'(쏠수록 커짐), '-v 문'(쏘면 줄다가 + 로 뒤집힘), '×2 문'
//  - 통 길: 왼쪽엔 무기 통(깨면 화력이 세진다), 오른쪽엔 병사 통(깨면 병사가 들어온다)이 줄지어 있다
//  - 적 군단: 마주 걸어온다. 쏜 만큼 줄고, 맞붙으면 멈춰 서서 적이 0이 될 때까지 싸운다
//  - 대장: 길 끝. 호위병과 체력을 다 0으로 만들면 통과
// 숫자는 단계 번호로 정해진 길(누구에게나 같음). 기준 부대(무난하게 고르는 사람)로 적 수를 맞춘다.

export const W = 360
export const H = 560
export const ROAD_L = 24
export const ROAD_R = W - 24
export const MID = W / 2
export const ARMY_Y = H - 105 // 부대가 서 있는 화면 높이
export const SPEED = 140 // 1초에 걷는 거리
export const RANGE = 300 // 이만큼 앞까지 쏜다
export const HORDE_SPEED = 55 // 적 군단이 마주 오는 빠르기
export const CONTACT = 70
export const ENEMY_BITE = 1.6
export const BOARD_GAP = 30 // 문 줄의 판 간격
export const START = 10
export const BARREL_GAP = 84 // 통 길의 통 간격
export const POWER_STEP = 0.15 // 무기 통 하나에 늘어나는 화력

export function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const pick = (rng, list) => list[Math.floor(rng() * list.length)]
const between = (rng, a, b) => a + rng() * (b - a)

/** 1초에 쏘는 힘 (1 = 적 한 명, 통 체력 1, 문 숫자 1) */
export const dps = (n, power = 1) => (n <= 0 ? 0 : (2 + 1.1 * Math.pow(n, 0.75)) * power)

/** 갈림길 한 칸을 지날 때 기준 부대가 얻는 수 (쏴서 더 얻는 건 빼고 본다 - 그만큼이 사람 몫 여유) */
export const SHOOT_GAIN = 0.6 // 문 앞에서 쏴서 얻는 몫 가운데 기준 부대가 챙긴다고 보는 비율
export function optionGain(o, n, shoot = false) {
  const extra = shoot ? dps(n) * (RANGE / SPEED) * SHOOT_GAIN : 0
  if (o.kind === 'rail') return o.k * o.m
  if (o.op === '+') return o.v + extra
  if (o.op === '-') return extra - o.v
  if (o.op === 'x') return n * (o.v - 1)
  return 0
}

/** 단계별 여유: 적과 부딪칠 때 기준 부대가 잃는 몫, 대장 앞에서 잃는 몫 */
export const lossShare = (L) => Math.min(0.55, 0.22 + 0.03 * (L - 1))
export const bossShare = (L) => Math.min(0.8, 0.45 + 0.035 * (L - 1))

function makeOption(rng, n, good, L) {
  if (good) {
    // 지금 병사의 60~100% 쯤 늘려 주는 좋은 칸
    const want = Math.max(8, Math.round(n * between(rng, 0.8, 1.3)))
    const r = rng()
    if (r < 0.45) {
      const m = Math.round(between(rng, 7, 12))
      const k = Math.max(1, Math.round(want / m))
      return { kind: 'rail', k, m }
    }
    if (r < 0.7 && n >= 12) return { kind: 'gate', op: 'x', v: 2 }
    return { kind: 'gate', op: '+', v: want }
  }
  // 덜 좋은 칸: 조금 늘리거나, 줄이는 문 (쏘면 뒤집을 수 있다)
  const r = rng()
  if (r < 0.35) {
    const m = Math.round(between(rng, 5, 8))
    const k = Math.max(1, Math.round((n * between(rng, 0.15, 0.3)) / m))
    return { kind: 'rail', k, m }
  }
  if (r < 0.55 && L >= 2) return { kind: 'gate', op: '+', v: Math.max(2, Math.round(n * between(rng, 0.15, 0.3))) }
  return { kind: 'gate', op: '-', v: Math.max(3, Math.round(n * between(rng, 0.2, 0.45))) }
}

/** 단계 L 의 길. 같은 L 이면 늘 같은 길 */
export function generate(L) {
  const rng = mulberry32(L * 7919 + 13)
  const items = []
  let n = START // 기준 부대
  let d = 420
  let power = 1
  const forks = 3 + Math.min(3, Math.floor((L - 1) / 3))
  const hordeEvery = L === 1 ? 3 : 2
  for (let i = 0; i < forks; i++) {
    const goodLeft = rng() < 0.5
    const a = makeOption(rng, n, goodLeft, L)
    const b = makeOption(rng, n, !goodLeft, L)
    const fork = { type: 'fork', d, left: a, right: b }
    items.push(fork)
    n += Math.round(Math.max(optionGain(a, n, true), optionGain(b, n, true)))
    let span = Math.max(a.kind === 'rail' ? (a.m - 1) * BOARD_GAP : 0, b.kind === 'rail' ? (b.m - 1) * BOARD_GAP : 0)
    d += span + 260
    // 통 길: 첫 갈림길 뒤에 한 번, 4단계부터는 두 번째도
    if (i === 0 || (L >= 4 && i === 2)) {
      const k = Math.min(6, 3 + Math.floor(L / 3))
      const time = (RANGE + (k - 1) * BARREL_GAP) / SPEED
      const budget = dps(n, power) * time * 0.75 // 한쪽만 쏘면 거의 다 깰 수 있는 양
      const weights = Array.from({ length: k }, (_, j) => 1 + j * 0.6)
      const wsum = weights.reduce((a, b) => a + b, 0)
      const menTotal = n * between(rng, 0.9, 1.2)
      for (let j = 0; j < k; j++) {
        const hp = Math.max(5, Math.round((budget * weights[j]) / wsum))
        const dj = d + j * BARREL_GAP
        items.push({ type: "barrel", col: "weapon", d: dj, side: "left", hp: Math.round(hp * 1.25), pow: POWER_STEP })
        const reward = Math.max(1, Math.round((menTotal * weights[j]) / wsum))
        items.push({ type: 'barrel', col: 'men', d: dj, side: 'right', hp, reward })
      }
      // 기준 부대: 오른쪽 병사 통을 절반쯤, 왼쪽 무기 통을 절반쯤 챙긴다고 본다
      n += Math.round(menTotal * 0.45)
      power += POWER_STEP * Math.floor(k / 2) * 0.3
      d += (k - 1) * BARREL_GAP + 240
    }
    if ((i + 1) % hordeEvery === 0 && i < forks - 1) {
      const kills = dps(n, power) * (RANGE / (SPEED + HORDE_SPEED)) * 0.85
      const loss = Math.round(n * lossShare(L))
      items.push({ type: 'horde', d: d + 200, e: Math.max(5, Math.round(kills + loss)) })
      n -= loss
      d += 420
    }
  }
  const kills = dps(n, power) * (RANGE / SPEED) * 0.85
  const need = Math.round(kills + n * bossShare(L))
  const escort = Math.round(need * 0.45)
  items.push({ type: 'boss', d: d + 160, escort, hp: Math.max(5, need - escort) })
  return { level: L, items, length: d + 160, refLeft: Math.max(1, n - Math.round(n * bossShare(L))) }
}

/** 판 하나: 걸은 거리 dist, 부대 위치 x, 병사 n */
export function createRun(L) {
  const g = generate(L)
  const items = g.items.map((it) => ({
    ...it,
    left: it.left && { ...it.left, got: 0 },
    right: it.right && { ...it.right, got: 0 },
    done: false,
    dmg: 0,
  }))
  return { level: L, items, length: g.length, dist: 0, x: MID, n: START, power: 1, kills: 0, over: null, carry: 0, events: [] }
}

export const sideOf = (x) => (x < MID ? 'left' : 'right')

/** 지금 쏘는 과녁 (앞으로 RANGE 안, 가장 가까운 것) */
export function targetOf(run) {
  const side = sideOf(run.x)
  let best = null
  for (const it of run.items) {
    if (it.done) continue
    const ahead = it.d - run.dist
    if (ahead < 0 || ahead > RANGE) continue
    let ok = false
    if (it.type === 'horde' || it.type === 'boss') ok = true
    else if (it.type === 'barrel') ok = it.side === side
    else if (it.type === 'fork') {
      const o = it[side]
      ok = o.kind === 'gate' && o.op !== 'x'
    }
    if (ok && (!best || it.d < best.d)) best = it
  }
  return best
}

function hit(run, it, amount) {
  const side = sideOf(run.x)
  if (it.type === 'fork') {
    const o = it[side]
    if (o.op === '-') {
      o.v -= amount
      if (o.v < 0) {
        o.op = '+'
        o.v = -o.v
        run.events.push({ kind: 'flip', it, side })
      } else if (o.v === 0) {
        o.op = '+'
        run.events.push({ kind: 'flip', it, side })
      }
    } else o.v += amount
  } else if (it.type === 'barrel') {
    it.hp -= amount
    if (it.hp <= 0) {
      it.hp = 0
      it.done = true
      if (it.col === 'weapon') {
        run.power += it.pow
        run.events.push({ kind: 'power', it, power: run.power })
      } else {
        run.n += it.reward
        run.events.push({ kind: 'reward', it, n: it.reward })
      }
    }
  } else if (it.type === 'horde') {
    const k = Math.min(it.e, amount)
    it.e -= k
    run.kills += k
    if (it.e <= 0) {
      it.done = true
      run.events.push({ kind: 'wiped', it })
    }
  } else if (it.type === 'boss') {
    let a = amount
    const k = Math.min(it.escort, a)
    it.escort -= k
    run.kills += k
    a -= k
    if (a > 0) it.hp = Math.max(0, it.hp - a)
  }
}

/**
 * dt 초만큼 걷는다. x 는 사람이 원하는 부대 위치 (이미 길 안으로 잘라 넘긴다).
 * 반환한 run.events 에 이번 걸음에 일어난 일이 쌓인다 (그림 쪽이 꺼내 쓴다).
 */
export function step(run, dt, x) {
  if (run.over) return run
  run.x = Math.max(ROAD_L + 46, Math.min(ROAD_R - 46, x))
  if (run.fight) return fightStep(run, dt)
  run.dist += SPEED * dt
  // 적 군단은 마주 걸어온다
  for (const it of run.items) if (it.type === 'horde' && !it.done && it.d - run.dist < RANGE + 160) it.d -= HORDE_SPEED * dt
  // 쏘기
  const tgt = targetOf(run)
  if (tgt) {
    run.carry += dps(run.n, run.power) * dt
    const whole = Math.floor(run.carry)
    if (whole > 0) {
      run.carry -= whole
      hit(run, tgt, whole)
    }
    run.target = tgt
  } else {
    run.carry = 0
    run.target = null
  }
  // 지나간 것
  const side = sideOf(run.x)
  for (const it of run.items) {
    if (it.done) continue
    if (it.type === 'fork') {
      for (const s of ['left', 'right']) {
        const o = it[s]
        if (o.kind !== 'rail') continue
        while (o.got < o.m && it.d + o.got * BOARD_GAP <= run.dist) {
          if (s === side) {
            run.n += o.k
            run.events.push({ kind: 'board', it, side: s, k: o.k, i: o.got })
          }
          o.got++
        }
      }
      const gateSide = ['left', 'right'].find((s) => it[s].kind === 'gate')
      if (gateSide && !it.gateDone && it.d <= run.dist) {
        it.gateDone = true
        const o = it[gateSide]
        if (side === gateSide) {
          const was = run.n
          if (o.op === '+') run.n += o.v
          else if (o.op === '-') run.n -= o.v
          else if (o.op === 'x') run.n *= o.v
          run.events.push({ kind: 'gate', it, side, delta: run.n - was })
        }
      }
      // 양쪽이 다 문이면 두 번째 문도 같은 때 지난다
      if (it.left.kind === 'gate' && it.right.kind === 'gate' && it.d <= run.dist) {
        if (!it.bothDone) {
          it.bothDone = true
          const other = gateSide === 'left' ? 'right' : 'left'
          if (side === other) {
            const o = it[other]
            const was = run.n
            if (o.op === '+') run.n += o.v
            else if (o.op === '-') run.n -= o.v
            else if (o.op === 'x') run.n *= o.v
            run.events.push({ kind: 'gate', it, side, delta: run.n - was })
          }
        }
      }
      const railsDone = ['left', 'right'].every((s) => it[s].kind !== 'rail' || it[s].got >= it[s].m)
      if (railsDone && it.d <= run.dist) it.done = true
    } else if (it.type === 'barrel' && it.d <= run.dist) {
      it.done = true
      run.events.push({ kind: 'missed', it })
    } else if ((it.type === 'horde' || it.type === 'boss') && it.d - CONTACT <= run.dist) {
      // 맞붙으면 멈춰 서서 적을 0으로 만들 때까지 싸운다
      run.dist = it.d - CONTACT
      run.fight = it
      run.melee = 0
      run.events.push({ kind: 'fight', it })
      break
    }
    if (run.n <= 0) {
      run.n = 0
      run.over = 'lose'
      run.why = it.type
      break
    }
  }
  if (run.n < 0) run.n = 0
  return run
}


export const enemyLeft = (it) => (it.type === 'boss' ? it.escort + it.hp : it.e)

/** 맞붙은 동안: 서로 같은 빠르기로 줄고, 화살은 계속 적을 깎는다. 적이 0이 되어야 지나간다. */
function fightStep(run, dt) {
  const it = run.fight
  run.target = it
  run.carry += dps(run.n, run.power) * dt
  // 적은 붙으면 더 세다: 내 병사가 ENEMY_BITE 명 줄 때 적은 1명 준다
  const rate = Math.max(12, 0.9 * Math.min(run.n, enemyLeft(it)))
  run.melee += rate * dt
  let hits = Math.floor(run.melee)
  run.melee -= hits
  let arrows = Math.floor(run.carry)
  run.carry -= arrows
  while ((hits > 0 || arrows > 0) && run.n > 0 && enemyLeft(it) > 0) {
    if (hits > 0) {
      run.bite = (run.bite || 0) + ENEMY_BITE
      const lose = Math.floor(run.bite)
      run.bite -= lose
      run.n -= lose
      hits--
      hit(run, it, 1)
    }
    if (arrows > 0 && enemyLeft(it) > 0) {
      hit(run, it, 1)
      arrows--
    }
  }
  if (enemyLeft(it) <= 0) {
    if (!it.done || it.type === 'boss') run.events.push({ kind: it.type === 'boss' ? 'bossdown' : 'wiped', it })
    it.done = true
    run.fight = null
    if (it.type === 'boss') run.over = 'win'
  } else if (run.n <= 0) {
    run.n = 0
    run.fight = null
    run.over = 'lose'
    run.why = it.type
  }
  return run
}

/** 90초 점수: 쓰러뜨린 적 + 통과할 때 남은 병사 + 단계 보너스 */
export const clearBonus = (L, left) => 50 * L + left

export const MAX_LEVEL = 9999

// ─── 90초 점수 ───
// 도달 단계 × 1,000 + 길 진행(최대 500) + 병사 수(로그) + 적 군단 200 + 대장 500 − 전멸 300
export const SCORE90 = { level: 1000, progress: 500, horde: 200, castle: 500, wipe: 300 }

/** 90초 점수. progress: 지금 단계 길을 걸은 비율 0~1, banked: 적 군단·대장·전멸로 쌓인 점수 */
export function score90({ level, progress = 0, soldiers = 0, banked = 0 }) {
  const p = Math.max(0, Math.min(1, progress))
  const squad = Math.round(100 * Math.log10(Math.max(0, soldiers) + 1))
  return Math.max(0, level * SCORE90.level + Math.floor(p * SCORE90.progress) + squad + banked)
}

// ─── 검사·조절용 봇: 갈림길은 이득 큰 쪽(가끔 틀림), 통 길은 정한 쪽에 선다 ───
const LANE = { left: (ROAD_L + MID) / 2, right: (MID + ROAD_R) / 2 }
export function autoPlay(L, { miss = 0, rand = Math.random, barrels = 'men', dt = 1 / 30 } = {}) {
  const run = createRun(L)
  let x = MID
  const decided = new Map()
  let weapons = 0
  for (let t = 0; t < 300 && !run.over; t += dt) {
    const next = run.items.find((it) => !it.done && it.d - run.dist > -5 && (it.type === 'fork' || it.type === 'barrel'))
    let want = x
    if (next && next.d - run.dist < 420) {
      if (!decided.has(next)) {
        let side
        if (next.type === 'fork') {
          const g = (s) => optionGain(next[s], run.n)
          side = g('left') >= g('right') ? 'left' : 'right'
          if (rand() < miss) side = side === 'left' ? 'right' : 'left'
        } else if (barrels === 'mix') side = next.col === 'weapon' && weapons < 2 ? 'left' : 'right'
        else side = barrels === 'weapon' ? 'left' : 'right'
        if (next.type === 'barrel' && side === 'left') weapons++
        decided.set(next, side)
      }
      want = LANE[decided.get(next)]
    }
    x += Math.max(-600 * dt, Math.min(600 * dt, want - x))
    step(run, dt, x)
    run.events.length = 0
  }
  return run
}
