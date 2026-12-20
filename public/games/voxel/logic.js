// 봄날 복셀 슬래셔 - 화면 없는 규칙 (난이도·업그레이드·웨이브 구성·90초 점수)
//
// 3D 그림과 싸움 판정은 ui.js 가 맡는다 (three.js). 여기는 숫자로만 정할 수 있는 것만 둔다.
// 이 파일은 DOM 을 쓰지 않아 node --test 로 바로 검사한다.

export const MAX_WAVE = 999
export const ARENA_RADIUS = 24
export const LAVA_RADIUS = 4.2
export const MAX_ENEMIES = 16 // 한 웨이브에 나오는 로봇 최대 수 (휴대폰이 버티게)

// 난이도: 90초 모드는 늘 '보통'으로 겨룬다 (순위가 같은 조건이 되게). 연습에서만 고른다
export const DIFFS = ['easy', 'normal', 'hard']
export const RANKED_DIFF = 'normal'
export const DIFF_CONFIG = {
  easy: {
    label: '쉬움', clones: 3, swordLenBase: 1.5, dashCooldown: 0.45, energyRegen: 42,
    enemySpeedMult: 0.65, telegraphTime: 0.9, arrowSpeed: 11, lavaInstantKill: false,
  },
  normal: {
    label: '보통', clones: 2, swordLenBase: 1.35, dashCooldown: 0.6, energyRegen: 32,
    enemySpeedMult: 0.85, telegraphTime: 0.65, arrowSpeed: 15, lavaInstantKill: false,
  },
  hard: {
    label: '어려움', clones: 1, swordLenBase: 1.1, dashCooldown: 0.9, energyRegen: 26,
    enemySpeedMult: 1.05, telegraphTime: 0.4, arrowSpeed: 21, lavaInstantKill: true,
  },
}

/** 판을 새로 열 때의 강화 상태 */
export function freshUpgrades(diff) {
  const cfg = DIFF_CONFIG[diff] ?? DIFF_CONFIG.normal
  return {
    swordLen: cfg.swordLenBase,
    fireSword: false,
    dashCooldown: cfg.dashCooldown,
    maxEnergy: 100,
    energyRegen: cfg.energyRegen,
    clones: cfg.clones,
    bowUnlocked: false,
    bowCooldown: 0.35,
  }
}

// 웨이브를 깰 때 고르는 강화 모듈. 글자는 strings.js 사전 열쇠 (ui 가 t() 로 옮긴다)
export const UPGRADES = [
  { id: 'swordLen', icon: '🗡️', title: '에너지 검 길이 확장', desc: '검의 길이와 공격 범위가 25% 늘어납니다.' },
  { id: 'fireSword', icon: '🔥', title: '불꽃 검 점화', desc: '검이 붉은 불꽃으로 바뀌어 맞은 로봇이 잠시 뒤 타서 부서집니다.' },
  { id: 'dashBoost', icon: '⚡', title: '부스터 과부하', desc: '대시를 더 자주 쓸 수 있고, 최대 에너지와 회복 속도가 늘어납니다.' },
  { id: 'extraClone', icon: '🤖', title: '클론 백업 추가', desc: '목숨(클론)이 1 늘고, 잘린 부위도 모두 고쳐집니다.' },
  { id: 'bowUnlock', icon: '🏹', title: '에너지 활 해금', desc: '멀리 있는 로봇에게 에너지 화살을 쏠 수 있습니다. 앞쪽 로봇을 저절로 겨눕니다.' },
  { id: 'bowFaster', icon: '🏹', title: '에너지 활 강화', desc: '화살을 더 빨리 이어서 쏠 수 있습니다.' },
  { id: 'repair', icon: '🔧', title: '아머 복셀 재생', desc: '잘려 나간 내 로봇의 부위를 모두 바로 고칩니다.' },
]

/** 이번에 고를 수 있는 강화 (활은 아직 없으면 '해금', 있으면 '강화' 하나만, 불꽃 검은 한 번만) */
export function upgradeChoices(up, rand = Math.random, k = 3) {
  const pool = UPGRADES.filter((u) => {
    if (u.id === 'bowUnlock') return !up.bowUnlocked
    if (u.id === 'bowFaster') return up.bowUnlocked && up.bowCooldown > 0.22
    if (u.id === 'fireSword') return !up.fireSword
    if (u.id === 'dashBoost') return up.dashCooldown > 0.35 || up.maxEnergy < 200
    return true
  })
  const out = [...pool]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out.slice(0, k)
}

/** 강화 하나를 적용한 새 상태 (부위 고치기 같은 그림 쪽 일은 ui 가 한다) */
export function applyUpgrade(up, id) {
  const next = { ...up }
  if (id === 'swordLen') next.swordLen += 0.25
  else if (id === 'fireSword') next.fireSword = true
  else if (id === 'dashBoost') {
    next.dashCooldown = Math.max(0.35, next.dashCooldown - 0.18)
    next.maxEnergy = Math.min(200, next.maxEnergy + 25)
    next.energyRegen += 10
  } else if (id === 'extraClone') next.clones += 1
  else if (id === 'bowUnlock') next.bowUnlocked = true
  else if (id === 'bowFaster') next.bowCooldown = Math.max(0.22, next.bowCooldown - 0.14)
  return next
}

/** 같은 씨앗이면 같은 수열 (90초 모드는 누구나 같은 웨이브 구성으로 겨룬다) */
export function seeded(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * 웨이브 구성: 로봇 종류와 처음 자리.
 * 2웨이브부터 궁수, 3웨이브부터 해머(큰 로봇), 4웨이브부터 궁수가 더 섞인다.
 */
export function waveRoster(wave, rand = Math.random) {
  const count = Math.min(MAX_ENEMIES, 2 + wave)
  const out = []
  for (let i = 0; i < count; i++) {
    let type = 'sword'
    if (wave >= 2 && i === count - 1) type = 'archer'
    else if (wave >= 3 && i === 0) type = 'hammer'
    else if (wave >= 4 && rand() < 0.3) type = 'archer'
    const angle = (i / count) * Math.PI * 2
    const dist = 14 + rand() * 5
    out.push({ type, x: Math.cos(angle) * dist, z: Math.sin(angle) * dist })
  }
  return out
}

/** 웨이브가 오를수록 빨라지는 칼 로봇 속도 (20웨이브에서 멈춘다) */
export const swordSpeed = (wave, mult) => (5.2 + Math.min(wave, 20) * 0.2) * mult

// 90초 점수: 처치·절단은 바로, 웨이브를 깨면 보너스, 시간이 끝날 때 살아 있으면 남은 클론 보너스
export const SCORE90 = { kill: 100, part: 20, wave: 500, perWave: 100, clone: 200 }
export const waveBonus = (wave) => SCORE90.wave + SCORE90.perWave * wave

/** 90초 점수 (부분 진행 포함). banked = 지금까지 깬 웨이브 보너스 합 */
export function score90({ kills = 0, parts = 0, banked = 0, clones = 0, alive = false } = {}) {
  const s = kills * SCORE90.kill + parts * SCORE90.part + banked + (alive ? Math.max(0, clones) * SCORE90.clone : 0)
  return Math.max(0, Math.round(s))
}
