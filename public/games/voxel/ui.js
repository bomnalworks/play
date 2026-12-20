// 봄날 복셀 슬래셔 - 3D 화면·입력·소리 (난이도·강화·웨이브 구성·점수는 logic.js)
//
// 메인 모드는 90초: 1웨이브부터 전체 90초 카운트다운(js/ninety.js) 안에 웨이브를 이어 가고,
// 점수(처치·절단·웨이브 보너스·남은 클론)로 90초 리그 순위를 겨룬다. 90초는 늘 '보통' 난이도.
// 연습은 시간 제한 없이 쉬움·보통·어려움을 고르고, 웨이브를 깰 때마다 그 자리를 이 브라우저에 남긴다.
// 3D 그림은 three.js r128 (index.html 이 먼저 불러 window.THREE 로 둔다).
import { track, store } from '../../js/browser.js'
import { createSound, bindSoundButton, FANFARE, GO, TIME_UP } from '../../js/sound.js'
import { celebrate, calm } from '../../js/celebrate.js'
import { createShare } from '../../js/share.js'
import { createHall } from '../../js/scores.js'
import { createShell } from '../../js/shell.js'
import { createNinety, startNinety, pauseNinety, remainingMs, mountNinetyBar } from '../../js/ninety.js'
import { makeT, num } from '../../js/lang.js'
import * as dicts from './strings.js?v=2'
import {
  MAX_WAVE, ARENA_RADIUS, LAVA_RADIUS, DIFFS, RANKED_DIFF, DIFF_CONFIG, UPGRADES,
  freshUpgrades, upgradeChoices, applyUpgrade, seeded, waveRoster, swordSpeed, waveBonus, score90,
} from './logic.js?v=2'

// 화면 구석에 보이는 판 번호. 고칠 때마다 올리고, index.html 과 import 의 ?v= 도 같이 바꾼다 (캐시를 깨려고)
export const VERSION = 2

const SAVE_KEY = 'bomnal-voxel-save-v1' // 연습: 난이도마다 웨이브 시작 때의 상태
const BEST_KEY = 'bomnal-voxel-best-v1' // 연습: 난이도마다 가장 멀리 간 웨이브
const BEST90_KEY = 'bomnal-voxel-best90-v1' // 90초 최고 점수 (이 브라우저)
const MODE_KEY = 'bomnal-voxel-mode-v1'
const DIFF_KEY = 'bomnal-voxel-diff-v1'
const SOUND_KEY = 'bomnal-voxel-sound-v1'
const SEED90 = 20261220 // 90초 모드는 누구나 같은 웨이브 구성
const END_MS = 1200 // 끝나고 이만큼 지나야 '한 번 더'·공유가 뜬다
const RESPAWN_MS = 900

const t = makeT(dicts)
const $ = (sel) => document.querySelector(sel)
const fmt = (n) => num(Math.max(0, Math.round(n)))

const stage = $('#stage')
const confetti = $('#confetti')
const waveBox = $('#wave')
const countBox = $('#count')
const statusBox = $('#status')
const againBtn = $('#again')
const soundBtn = $('#sound')
const modeBtns = { '90s': $('#mode-90'), practice: $('#mode-practice') }
const ninetyBox = $('#ninety')
const ninetyBar = mountNinetyBar(ninetyBox)
const hud = $('#hud')
const sayBox = $('#say')
const menuBox = $('#menu')
const askBox = $('#ask')
const upgradeBox = $('#upgrade')
const overBox = $('#over')
const touchBox = $('#touch')
const knob = $('#knob')
const stick = $('#stick')
const camBtn = $('#cam')
const diffBtns = [...document.querySelectorAll('#diffs [data-diff]')]

const TUNES = { win: FANFARE, go: GO, over: TIME_UP }
const sound = createSound(SOUND_KEY, TUNES)
bindSoundButton(soundBtn, sound)
const share = createShare({ wrap: stage, game: t('봄날 복셀 슬래셔'), path: '/games/voxel/' })
// 명예의 전당: 90초 리그('90s' 판)만 쓴다. 연습은 순위 제외, 여유모드(+35% 시간)도 글로벌 순위 제외 (scores.js)
const hall = createHall('voxel')
const say = (text) => (statusBox.textContent = text)

/* ---------- 효과음: 칼·레이저 소리는 주파수가 미끄러지는 소리라 따로 만든다 (켜고 끄기는 sound 를 따른다) ---------- */
let actx = null
function sweep(freq, endFreq, dur, type = 'sawtooth', vol = 0.1) {
  if (!sound.on) return
  try {
    actx ??= new (window.AudioContext ?? window.webkitAudioContext)()
    if (actx.state === 'suspended') actx.resume()
    const now = actx.currentTime
    const osc = actx.createOscillator()
    const g = actx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur)
    g.gain.setValueAtTime(vol, now)
    g.gain.exponentialRampToValueAtTime(0.001, now + dur)
    osc.connect(g).connect(actx.destination)
    osc.start(now)
    osc.stop(now + dur)
  } catch {
    /* 소리는 못 나도 놀이는 그대로 된다 */
  }
}
const sfx = {
  swing: (fire) => {
    sweep(fire ? 260 : 340, 80, 0.16, 'sawtooth', 0.09)
    sweep(fire ? 600 : 880, 180, 0.11, 'triangle', 0.05)
  },
  slice: () => {
    sweep(520, 120, 0.12, 'square', 0.1)
    sweep(180, 40, 0.22, 'sawtooth', 0.12)
  },
  dash: () => sweep(180, 620, 0.18, 'triangle', 0.1),
  bow: () => sweep(920, 260, 0.14, 'sine', 0.1),
  hit: () => sweep(140, 35, 0.28, 'sawtooth', 0.16),
}

/* ---------- three.js 가 없으면 (막혔거나 못 받음) 안내만 ---------- */
const THREE = window.THREE
if (!THREE) {
  menuBox.innerHTML = `<p class="vx-lead">${t('3D 그림 도구를 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.')}</p>`
  throw new Error('three.js not loaded')
}

/* ---------- 상태 ---------- */
// phase: menu (시작 전) | play | upgrade (강화 고르기) | over (연습: 클론 다 잃음) | end (90초 끝)
let mode = store.read(MODE_KEY, '90s') === 'practice' ? 'practice' : '90s'
let diff = DIFFS.includes(store.read(DIFF_KEY, 'easy')) ? store.read(DIFF_KEY, 'easy') : 'easy'
let phase = 'menu'
let phaseAt = 0
let runId = 0 // 판을 새로 열 때마다 1씩 - 늦게 오는 부활 타이머가 다음 판에 끼지 않게
let wave = 1
let kills = 0
let parts = 0
let up = freshUpgrades('normal')
let rand = Math.random
let ninety = createNinety()
let run90 = null // { banked, easy, extended, finished, wiped }
let finalScore = 0
let startSnap = null // 연습: 지금 웨이브를 시작할 때의 상태 (클론을 다 잃으면 여기서 다시)
let camMode = 'quarter'

const is90 = () => mode === '90s'
const activeDiff = () => (is90() ? RANKED_DIFF : diff)
const cfg = () => DIFF_CONFIG[activeDiff()]
const logEvent = (name) => track(is90() ? `voxel_90_${name}` : `voxel_${name}`)

const shell = createShell({
  gameId: 'voxel',
  onAccessibilityChange: (state) => {
    // 도중에 여유모드를 켜면 남은 시간을 늘려 주되 그 판은 순위에서 뺀다 (켰다 꺼도 run90.easy 가 남는다)
    if (!state.easyMode || !is90() || phase === 'menu' || !run90 || run90.finished || run90.extended) return
    ninety.durationMs = Math.round(ninety.durationMs * 1.35)
    run90.easy = true
    run90.extended = true
  },
})

/* ---------- 3D 판 ---------- */
let scene, camera, renderer
let player = null
let enemies = []
let debris = []
let projectiles = []
let slashTrails = []
const pillars = []
let hitstop = 0
let shakeAmt = 0
let lockedEnemy = null
let aimLaser = null
let bowCharging = false
let bowChargeTime = 0

// 같은 모양·색은 한 번만 만들어 같이 쓴다 (판을 오래 해도 메모리가 늘지 않게)
const geoCache = new Map()
const box = (w, h, d) => {
  const k = `${w},${h},${d}`
  if (!geoCache.has(k)) geoCache.set(k, new THREE.BoxGeometry(w, h, d))
  return geoCache.get(k)
}
const matCache = new Map()
function mat(kind, color, extra = {}) {
  const k = `${kind}:${color}:${JSON.stringify(extra)}`
  if (!matCache.has(k)) {
    matCache.set(k, kind === 'basic' ? new THREE.MeshBasicMaterial({ color, ...extra }) : new THREE.MeshStandardMaterial({ color, ...extra }))
  }
  return matCache.get(k)
}
const UNIT = new THREE.BoxGeometry(1, 1, 1)

function initScene() {
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x07070c)
  scene.fog = new THREE.FogExp2(0x07070c, 0.016)
  camera = new THREE.PerspectiveCamera(58, 1, 0.1, 200)
  camera.position.set(0, 18, 18)

  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.domElement.className = 'vx-canvas'
  stage.prepend(renderer.domElement)

  scene.add(new THREE.AmbientLight(0x8fa8ff, 0.55))
  const sun = new THREE.DirectionalLight(0xffffff, 0.9)
  sun.position.set(16, 32, 14)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.camera.near = 5
  sun.shadow.camera.far = 80
  const d = 28
  Object.assign(sun.shadow.camera, { left: -d, right: d, top: d, bottom: -d })
  scene.add(sun)
  const cyan = new THREE.PointLight(0x22d3ee, 1.5, 45)
  cyan.position.set(-14, 8, -14)
  scene.add(cyan)
  const pink = new THREE.PointLight(0xf43f5e, 1.5, 45)
  pink.position.set(14, 8, 14)
  scene.add(pink)

  buildArena()
  const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -10, 0), new THREE.Vector3(0, -10, 0)])
  aimLaser = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.65 }))
  aimLaser.visible = false
  scene.add(aimLaser)
  fitRenderer()
}

function fitRenderer() {
  const w = Math.max(1, stage.clientWidth)
  const h = Math.max(1, stage.clientHeight)
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
}

function buildArena() {
  const floor = new THREE.Mesh(
    new THREE.CylinderGeometry(ARENA_RADIUS, ARENA_RADIUS + 1.5, 1.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x13141f, roughness: 0.7, metalness: 0.4 }),
  )
  floor.position.y = -0.6
  floor.receiveShadow = true
  scene.add(floor)
  const grid = new THREE.GridHelper(ARENA_RADIUS * 1.9, 24, 0x22d3ee, 0x1e293b)
  grid.position.y = 0.02
  scene.add(grid)
  // 가운데 용암 (쉬움·보통은 튕겨 나오고, 어려움은 바로 부서진다. 적 로봇은 늘 부서진다)
  const lava = new THREE.Mesh(
    new THREE.CylinderGeometry(LAVA_RADIUS, LAVA_RADIUS, 0.15, 24),
    new THREE.MeshStandardMaterial({ color: 0xff4500, emissive: 0xff2200, emissiveIntensity: 1.4, roughness: 0.4 }),
  )
  lava.position.y = 0.01
  scene.add(lava)
  const ring = new THREE.Mesh(new THREE.RingGeometry(LAVA_RADIUS, LAVA_RADIUS + 0.5, 24), new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide }))
  ring.rotation.x = -Math.PI / 2
  ring.position.y = 0.03
  scene.add(ring)
  // 팔각형 벽과 네온 줄
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + Math.PI / 8
    const wx = Math.cos(angle) * (ARENA_RADIUS - 0.5)
    const wz = Math.sin(angle) * (ARENA_RADIUS - 0.5)
    const wall = new THREE.Mesh(box(1.5, 5.5, 19.5), mat('std', 0x0f172a, { roughness: 0.5, metalness: 0.6 }))
    wall.position.set(wx, 2.5, wz)
    wall.rotation.y = -angle
    wall.receiveShadow = true
    scene.add(wall)
    const neon = new THREE.Mesh(box(1.65, 0.25, 19.5), mat('basic', i % 2 === 0 ? 0x22d3ee : 0xf43f5e))
    neon.position.set(wx, 5.3, wz)
    neon.rotation.y = -angle
    scene.add(neon)
  }
  // 기둥 4개 (뒤에 숨어 화살을 피할 수 있다)
  for (const [px, pz] of [[-11, -11], [11, -11], [-11, 11], [11, 11]]) {
    const pillar = new THREE.Mesh(box(2.6, 7.5, 2.6), mat('std', 0x1e293b, { roughness: 0.5, metalness: 0.7 }))
    pillar.position.set(px, 3.75, pz)
    pillar.castShadow = true
    pillar.receiveShadow = true
    scene.add(pillar)
    const cap = new THREE.Mesh(box(2.8, 0.35, 2.8), mat('basic', 0xa855f7))
    cap.position.set(px, 6.8, pz)
    scene.add(cap)
    pillars.push({ x: px, z: pz, radius: 1.7 })
  }
}

/* ---------- 복셀 로봇 (부위마다 따로 잘려 나간다) ---------- */
function part(group, geoArgs, material, y, partColor) {
  const g = new THREE.Group()
  const m = new THREE.Mesh(box(...geoArgs), material)
  m.position.y = y
  m.castShadow = true
  g.add(m)
  group.add(g)
  return { group: g, alive: true, color: partColor }
}

function createRobot(opts) {
  const group = new THREE.Group()
  const scale = opts.scale || 1
  group.scale.setScalar(scale)
  const bodyMat = mat('std', opts.color, { roughness: 0.45, metalness: 0.5 })
  const darkMat = mat('std', 0x1e293b, { roughness: 0.6, metalness: 0.6 })
  const eyeMat = mat('basic', opts.eyeColor || 0x22d3ee)
  const parts = {}

  parts.torso = part(group, [1.1, 1.3, 0.65], bodyMat, 1.65, opts.color)
  const core = new THREE.Mesh(box(0.42, 0.42, 0.72), eyeMat)
  core.position.set(0, 1.75, 0.02)
  parts.torso.group.add(core)

  parts.head = part(group, [0.75, 0.75, 0.75], bodyMat, 2.75, opts.color)
  const visor = new THREE.Mesh(box(0.62, 0.18, 0.8), eyeMat)
  visor.position.set(0, 2.8, 0.02)
  parts.head.group.add(visor)

  parts.leftArm = part(group, [0.4, 1.15, 0.4], darkMat, -0.4, 0x334155)
  parts.leftArm.group.position.set(-0.82, 2.15, 0)
  parts.rightArm = part(group, [0.4, 1.15, 0.4], darkMat, -0.4, 0x334155)
  parts.rightArm.group.position.set(0.82, 2.15, 0)
  parts.leftLeg = part(group, [0.42, 1.0, 0.45], darkMat, -0.5, 0x334155)
  parts.leftLeg.group.position.set(-0.32, 1.0, 0)
  parts.rightLeg = part(group, [0.42, 1.0, 0.45], darkMat, -0.5, 0x334155)
  parts.rightLeg.group.position.set(0.32, 1.0, 0)

  let weapon = null
  if (opts.weapon === 'sword') {
    weapon = swordMesh(opts.swordColor || 0x22d3ee, opts.swordLen || 1)
    weapon.position.set(0, -0.85, 0.2)
    weapon.rotation.x = Math.PI / 2.2
  } else if (opts.weapon === 'hammer') {
    weapon = new THREE.Group()
    const handle = new THREE.Mesh(box(0.18, 2.8, 0.18), darkMat)
    handle.position.y = 1.0
    const head = new THREE.Mesh(box(1.1, 0.9, 1.1), mat('std', 0xef4444, { emissive: 0x7f1d1d, emissiveIntensity: 0.6 }))
    head.position.y = 2.4
    weapon.add(handle, head)
    weapon.position.set(0, -0.85, 0.25)
    weapon.rotation.x = Math.PI / 2.5
  } else if (opts.weapon === 'bow') {
    weapon = new THREE.Mesh(box(0.18, 1.4, 0.45), mat('std', 0xfacc15, { emissive: 0xa16207, emissiveIntensity: 0.5 }))
    weapon.position.set(0, -0.7, 0.35)
  }
  if (weapon) parts.rightArm.group.add(weapon)
  scene.add(group)

  return {
    mesh: group, parts, weapon, type: opts.type || 'sword', isPlayer: !!opts.isPlayer, alive: true,
    speed: opts.speed || 8, radius: 0.9 * scale, attackCooldown: 0, telegraph: 0, ring: null,
    dashTimer: 0, dashCooldown: 0, dashDir: new THREE.Vector3(), invuln: 0, swing: 0, swingDir: 1,
    burn: 0, walk: Math.random() * 10, energy: 100, bowCooldown: 0,
  }
}

function swordMesh(color, len) {
  const g = new THREE.Group()
  const hilt = new THREE.Mesh(box(0.16, 0.55, 0.16), mat('std', 0x334155))
  const guard = new THREE.Mesh(box(0.55, 0.14, 0.24), mat('std', 0x64748b))
  guard.position.y = 0.28
  const bladeLen = Math.round(2.6 * len * 100) / 100
  const blade = new THREE.Mesh(box(0.14, bladeLen, 0.28), mat('std', color, { emissive: color, emissiveIntensity: 1.5, roughness: 0.1 }))
  blade.position.y = 0.32 + bladeLen / 2
  g.add(hilt, guard, blade)
  return g
}

function rebuildSword() {
  if (!player) return
  if (player.weapon) player.parts.rightArm.group.remove(player.weapon)
  player.weapon = swordMesh(up.fireSword ? 0xff4500 : 0x22d3ee, up.swordLen)
  player.weapon.position.set(0, -0.85, 0.2)
  player.weapon.rotation.x = Math.PI / 2.2
  player.parts.rightArm.group.add(player.weapon)
}

function repairRobot(robot) {
  for (const p of Object.values(robot.parts)) {
    p.alive = true
    p.group.visible = true
  }
}

function removeRobot(robot) {
  scene.remove(robot.mesh)
  if (robot.ring) {
    robot.ring.material.dispose()
    robot.ring = null
  }
}

/* ---------- 파편·궤적 ---------- */
function spawnDebris(pos, color, count = 10, spark = false) {
  if (calm()) count = Math.ceil(count / 3)
  for (let i = 0; i < count; i++) {
    const size = spark ? 0.1 + Math.random() * 0.12 : 0.18 + Math.random() * 0.28
    const m = new THREE.Mesh(UNIT, spark ? mat('basic', color) : mat('std', color, { roughness: 0.6, metalness: 0.4 }))
    m.scale.setScalar(size)
    m.position.set(pos.x + (Math.random() - 0.5) * 0.8, pos.y + 0.8 + Math.random() * 1.4, pos.z + (Math.random() - 0.5) * 0.8)
    scene.add(m)
    const sp = spark ? 16 : 11
    debris.push({
      mesh: m,
      size,
      vel: new THREE.Vector3((Math.random() - 0.5) * sp, 4 + Math.random() * (spark ? 10 : 8), (Math.random() - 0.5) * sp),
      rot: new THREE.Vector3((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14),
      life: spark ? 0.5 + Math.random() * 0.35 : 2.8 + Math.random() * 1.5,
    })
  }
  // 너무 많이 쌓이면 오래된 것부터 치운다 (휴대폰이 버티게)
  while (debris.length > 260) scene.remove(debris.shift().mesh)
}

function spawnTrail(origin, angle, radius, fire) {
  const mesh = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.55, radius * 1.05, 16, 1, -0.95, 1.9),
    new THREE.MeshBasicMaterial({ color: fire ? 0xff4500 : 0x22d3ee, transparent: true, opacity: 0.85, side: THREE.DoubleSide }),
  )
  mesh.position.set(origin.x, 1.65, origin.z)
  mesh.rotation.x = -Math.PI / 2
  mesh.rotation.z = -angle + Math.PI / 2
  scene.add(mesh)
  slashTrails.push({ mesh, life: 0.16, max: 0.16 })
}

/* ---------- 해설자 한마디 ---------- */
let sayTimer = 0
function comment(text) {
  sayBox.textContent = `🎙️ ${text}`
  sayBox.classList.remove('pop')
  void sayBox.offsetWidth // 애니메이션을 처음부터
  sayBox.classList.add('pop')
  clearTimeout(sayTimer)
  sayTimer = setTimeout(() => sayBox.classList.remove('pop'), 3200)
}
const KILL_LINES = [
  '와우! 복셀 파편이 사방으로 튀는군요!',
  '아레나가 고철 조각으로 가득 차고 있습니다!',
  '완벽한 절단입니다! 관중들이 열광합니다!',
  '저 로봇의 수리비는 꽤 많이 나오겠군요.',
]

/* ---------- 절단·처치 ---------- */
function cutPart(robot, name) {
  const p = robot.parts[name]
  if (!p || !p.alive) return false
  p.alive = false
  p.group.visible = false
  const at = robot.mesh.position
  spawnDebris(at, p.color, 9)
  spawnDebris(at, 0xffaa00, 8, true)
  if (!robot.isPlayer) {
    parts++
    sfx.slice()
    hitstop = 0.045
    shakeAmt = Math.max(shakeAmt, 0.35)
  }
  if (name === 'head' || name === 'torso') killRobot(robot)
  return true
}

function killRobot(robot) {
  if (!robot.alive) return
  robot.alive = false
  const pos = robot.mesh.position.clone()
  spawnDebris(pos, robot.isPlayer ? 0x22d3ee : 0xff5555, 22)
  spawnDebris(pos, 0xfbbf24, 16, true)
  removeRobot(robot)
  if (robot.isPlayer) return playerDown()
  kills++
  if (kills === 1) comment(t('첫 로봇을 두 동강 냈습니다! 멋진 솜씨군요!'))
  else if (Math.random() < 0.32) comment(t(KILL_LINES[Math.floor(Math.random() * KILL_LINES.length)]))
  checkWaveClear()
}

/* ---------- 판 열기·웨이브 ---------- */
function clearArena() {
  for (const e of enemies) removeRobot(e)
  enemies = []
  for (const p of projectiles) scene.remove(p.mesh)
  projectiles = []
  for (const d of debris) scene.remove(d.mesh)
  debris = []
  for (const s of slashTrails) {
    scene.remove(s.mesh)
    s.mesh.geometry.dispose()
    s.mesh.material.dispose()
  }
  slashTrails = []
  if (player) removeRobot(player)
  player = null
  lockedEnemy = null
  bowCharging = false
  bowChargeTime = 0
  aimLaser.visible = false
}

function spawnPlayer() {
  player = createRobot({ isPlayer: true, color: 0xe2e8f0, eyeColor: 0x22d3ee, weapon: 'sword', swordColor: up.fireSword ? 0xff4500 : 0x22d3ee, swordLen: up.swordLen, speed: 10.5 })
  player.mesh.position.set(0, 0, 12)
  player.mesh.rotation.y = Math.PI
  player.energy = up.maxEnergy
}

function spawnWave(n) {
  const c = cfg()
  for (const s of waveRoster(n, rand)) {
    let opts = { type: s.type, color: 0x10b981, eyeColor: 0x34d399, weapon: 'sword', swordColor: 0x38bdf8, speed: swordSpeed(n, c.enemySpeedMult), scale: 1 }
    if (s.type === 'archer') opts = { ...opts, color: 0xeab308, eyeColor: 0xfef08a, weapon: 'bow', speed: 4.2 * c.enemySpeedMult }
    else if (s.type === 'hammer') opts = { ...opts, color: 0xef4444, eyeColor: 0xfca5a5, weapon: 'hammer', speed: 3.4 * c.enemySpeedMult, scale: 1.32 }
    const e = createRobot(opts)
    e.mesh.position.set(s.x, 0, s.z)
    e.attackCooldown = 1.4 + rand() * 1.0
    // 공격 예고: 바닥에 깜빡이는 고리
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.1, 1.45, 24),
      new THREE.MeshBasicMaterial({ color: s.type === 'archer' ? 0xfacc15 : 0xef4444, transparent: true, opacity: 0, side: THREE.DoubleSide }),
    )
    ring.rotation.x = -Math.PI / 2
    ring.position.y = 0.06
    e.mesh.add(ring)
    e.ring = ring
    enemies.push(e)
  }
  const kinds = new Set(enemies.map((e) => e.type))
  if (n === 2 && kinds.has('archer')) comment(t('조심하세요! 멀리서 쏘는 궁수 로봇이 나왔습니다!'))
  else if (n === 3 && kinds.has('hammer')) comment(t('커다란 해머 로봇이 아레나에 들어왔습니다!'))
  else if (n > 1) comment(t('{n}웨이브 시작! 더 많은 로봇이 몰려옵니다!', { n }))
}

function setPhase(next) {
  phase = next
  phaseAt = performance.now()
  showOverlays()
}

// 판 하나를 연다 (from: 연습 이어 하기 상태)
function begin(from = null) {
  runId++
  clearArena()
  share.hide()
  hideCovers()
  finalScore = 0
  if (is90()) {
    rand = seeded(SEED90)
    wave = 1
    kills = 0
    parts = 0
    up = freshUpgrades(RANKED_DIFF)
    run90 = { banked: 0, easy: shell.isEasy(), extended: false, finished: false, wiped: false }
    run90.extended = run90.easy
    ninety = createNinety(run90.easy ? Math.round(90000 * 1.35) : 90000)
    startNinety(ninety, performance.now())
  } else {
    run90 = null
    rand = Math.random
    const s = from ?? { wave: 1, kills: 0, parts: 0, up: freshUpgrades(diff) }
    wave = s.wave
    kills = s.kills
    parts = s.parts
    up = { ...freshUpgrades(diff), ...s.up }
    startSnap = { wave, kills, parts, up: { ...up } }
  }
  spawnPlayer()
  spawnWave(wave)
  setPhase('play')
  sound.play('go')
  logEvent('start')
  comment(
    is90()
      ? t('90초 시작! 웨이브를 이어 가며 로봇을 해체하세요!')
      : t('[{d}] {n}웨이브 개막! 살아남아 모든 로봇을 해체하세요!', { d: t(cfg().label), n: wave }),
  )
  say(is90() ? t('시작! {s}초 동안 웨이브를 이어 가며 점수를 모으세요', { s: Math.round(ninety.durationMs / 1000) }) : t('{n}웨이브 시작', { n: wave }))
  stage.focus({ preventScroll: true })
}

function playerDown() {
  sfx.hit()
  shakeAmt = 0.7
  stage.classList.add('hurt')
  setTimeout(() => stage.classList.remove('hurt'), 400)
  if (sound.on) navigator.vibrate?.(80)
  if (up.clones > 0) {
    up.clones--
    comment(t('클론 파괴! 남은 백업 클론 {n}기 투입!', { n: up.clones }))
    const id = runId
    setTimeout(() => {
      if (id !== runId || phase !== 'play') return
      spawnPlayer()
      player.invuln = 2
    }, RESPAWN_MS)
    return
  }
  if (is90()) return finish90(true)
  gameOver()
}

function checkWaveClear() {
  if (enemies.some((e) => e.alive) || phase !== 'play') return
  sweep(440, 450, 0.28, 'triangle', 0.1)
  setTimeout(() => sweep(554, 565, 0.28, 'triangle', 0.1), 95)
  setTimeout(() => sweep(659, 672, 0.28, 'triangle', 0.1), 190)
  setTimeout(() => sweep(880, 898, 0.28, 'triangle', 0.1), 285)
  logEvent('clear')
  if (run90 && !run90.finished) run90.banked += waveBonus(wave)
  if (player && player.alive) repairRobot(player)
  bowCharging = false
  if (!is90()) {
    const best = store.read(BEST_KEY, {})
    if (!((best[diff] ?? 0) >= wave)) store.write(BEST_KEY, { ...best, [diff]: wave })
  }
  // 90초 모드는 고르는 동안 시계를 멈춘다 (읽는 시간이 점수를 깎지 않게)
  if (run90) pauseNinety(ninety, performance.now())
  comment(is90() ? t('{n}웨이브 클리어! +{b}점', { n: wave, b: fmt(waveBonus(wave)) }) : t('{n}웨이브 클리어! 강화할 모듈을 고르세요!', { n: wave }))
  showUpgrades()
}

let choices = []
function showUpgrades() {
  choices = upgradeChoices(up, rand)
  const cards = $('#cards')
  cards.replaceChildren(
    ...choices.map((u, i) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'vx-card'
      b.innerHTML = '<span class="vx-card-icon" aria-hidden="true"></span><span class="vx-card-text"><strong></strong><small></small></span><kbd aria-hidden="true"></kbd>'
      b.querySelector('.vx-card-icon').textContent = u.icon
      b.querySelector('strong').textContent = t(u.title)
      b.querySelector('small').textContent = t(u.desc)
      b.querySelector('kbd').textContent = String(i + 1)
      b.addEventListener('click', () => pickUpgrade(i))
      return b
    }),
  )
  $('#upgrade-title').textContent = t('{n}웨이브 클리어!', { n: wave })
  setPhase('upgrade')
  say(`${t('{n}웨이브 클리어!', { n: wave })} ${t('강화 모듈을 하나 고르세요')}`)
  cards.firstElementChild?.focus({ preventScroll: true })
}

function pickUpgrade(i) {
  if (phase !== 'upgrade' || !choices[i]) return
  const id = choices[i].id
  up = applyUpgrade(up, id)
  if (player) {
    if (id === 'extraClone' || id === 'repair') repairRobot(player)
    if (id === 'swordLen' || id === 'fireSword') rebuildSword()
  }
  wave = Math.min(MAX_WAVE, wave + 1)
  if (!is90()) {
    // 다음 웨이브를 시작하는 자리를 남긴다 (클론을 다 잃어도, 다음에 와도 여기서 다시)
    startSnap = { wave, kills, parts, up: { ...up } }
    store.write(SAVE_KEY, { ...store.read(SAVE_KEY, {}), [diff]: startSnap })
  }
  spawnWave(wave)
  if (run90) startNinety(ninety, performance.now())
  setPhase('play')
  say(t('{n}웨이브 시작', { n: wave }))
  stage.focus({ preventScroll: true })
}

// 90초 끝 (시간이 다 됐거나 클론을 다 잃음). 부분 진행까지 점수로 세고 90초 리그에 올린다
function finish90(wiped = false) {
  if (!run90 || run90.finished) return
  run90.finished = true
  run90.wiped = wiped
  pauseNinety(ninety, performance.now())
  finalScore = score90({ kills, parts, banked: run90.banked, clones: up.clones, alive: !wiped && !!player?.alive })
  logEvent('finish')
  sound.play('over')
  if (finalScore > 0 && !calm()) celebrate(confetti, { duration: 900 })
  const best = store.read(BEST90_KEY, 0)
  if (finalScore > best) store.write(BEST90_KEY, finalScore)
  $('#over-title').textContent = wiped ? t('클론이 모두 파괴되었습니다') : t('90초 끝!')
  $('#over-score').textContent = t('{n}점', { n: fmt(finalScore) })
  $('#over-score').hidden = false
  $('#over-best').textContent = t('이 브라우저 최고 {n}점', { n: fmt(Math.max(best, finalScore)) })
  fillStats()
  $('#over-retry').textContent = t('한 번 더')
  $('#over-first').hidden = true
  setPhase('end')
  say(t('90초 끝! {score}점, {n}웨이브까지 갔어요', { score: fmt(finalScore), n: wave }))
  if (run90.easy && !shell.isEasy()) {
    shell.saveLocalRank('90s', { score: finalScore, display: t('{n}점', { n: fmt(finalScore) }), label: t('여유모드') })
  } else hall.offer('90s', finalScore)
}

// 연습: 클론을 다 잃음
function gameOver() {
  logEvent('over')
  sound.play('over')
  const best = store.read(BEST_KEY, {})[diff] ?? 0
  $('#over-title').textContent = t('클론이 모두 파괴되었습니다')
  $('#over-score').hidden = true
  $('#over-best').textContent = best ? t('{d} 최고 {n}웨이브 클리어', { d: t(cfg().label), n: best }) : t('해설자: 정말 처참하군요! 하지만 훌륭한 복셀 쇼였습니다!')
  fillStats()
  const from = startSnap?.wave ?? 1
  $('#over-retry').textContent = from > 1 ? t('{n}웨이브부터 다시', { n: from }) : t('다시 도전')
  $('#over-first').hidden = from <= 1
  setPhase('over')
  say(t('클론이 모두 파괴되었습니다. {n}웨이브까지 갔어요', { n: wave }))
}

function fillStats() {
  $('#stat-wave').textContent = fmt(wave)
  $('#stat-kills').textContent = fmt(kills)
  $('#stat-parts').textContent = fmt(parts)
}

/* ---------- 덮개 (시작·이어 하기·강화·끝) ---------- */
function hideCovers() {
  for (const el of [menuBox, askBox, upgradeBox, overBox]) el.hidden = true
}

function showOverlays() {
  menuBox.hidden = phase !== 'menu' || !askBox.hidden
  upgradeBox.hidden = phase !== 'upgrade'
  overBox.hidden = phase !== 'over' && phase !== 'end'
  if (phase !== 'menu') askBox.hidden = true
  hud.hidden = phase === 'menu'
  touchBox.hidden = !touchUi || phase !== 'play'
  for (const [m, btn] of Object.entries(modeBtns)) btn.setAttribute('aria-pressed', String(m === mode))
  ninetyBox.hidden = !is90()
  $('#menu-lead').textContent = is90()
    ? t('90초 동안 웨이브를 이어 가며 로봇을 베어 점수를 모으세요. 90초 리그는 보통 난이도로 겨룹니다.')
    : t('시간 제한 없이 웨이브를 이어 갑니다. 웨이브를 깰 때마다 그 자리가 이 브라우저에 남아요.')
  $('#diffs').hidden = is90()
  for (const b of diffBtns) b.setAttribute('aria-pressed', String(b.dataset.diff === diff))
  showBar()
}

function showBar() {
  const left = enemies.filter((e) => e.alive).length
  waveBox.textContent = t('{n}웨이브', { n: wave })
  countBox.textContent = phase === 'menu' ? '' : t('남은 로봇 {left} · 처치 {k} · 절단 {p}', { left, k: fmt(kills), p: fmt(parts) })
}

// 메뉴로 (아직 시작 안 한 상태)
function toMenu() {
  runId++
  clearArena()
  share.hide()
  run90 = null
  ninety = createNinety()
  wave = 1
  kills = 0
  parts = 0
  up = freshUpgrades(activeDiff())
  hideCovers()
  setPhase('menu')
  if (!askResume()) say(is90() ? t('90초 게임. 아레나 입장을 누르면 시작') : t('연습 모드. 난이도를 고르고 아레나 입장을 누르세요'))
}

const savedOf = (d) => {
  const s = store.read(SAVE_KEY, {})?.[d]
  return s && Number.isInteger(s.wave) && s.wave >= 2 && s.wave <= MAX_WAVE ? s : null
}

function askResume() {
  if (is90()) return false
  const s = savedOf(diff)
  if (!s) return false
  const best = store.read(BEST_KEY, {})[diff] ?? 0
  $('#ask-title').textContent = t('지난번 {d} {n}웨이브까지 했어요', { d: t(cfg().label), n: s.wave })
  $('#ask-best').textContent = best ? t('지금까지 최고 {n}웨이브 클리어', { n: best }) : ''
  $('#ask-continue').textContent = t('{n}웨이브부터 이어서', { n: s.wave })
  askBox.hidden = false
  menuBox.hidden = true
  $('#ask-continue').focus({ preventScroll: true })
  say(t('지난번 {n}웨이브까지 했어요. 이어서 할지, 1웨이브부터 다시 할지 고르세요', { n: s.wave }))
  return true
}

$('#ask-continue').addEventListener('click', () => {
  askBox.hidden = true
  begin(savedOf(diff))
})
$('#ask-restart').addEventListener('click', () => {
  const all = { ...store.read(SAVE_KEY, {}) }
  delete all[diff]
  store.write(SAVE_KEY, all)
  askBox.hidden = true
  wave = 1
  setPhase('menu')
  say(t('1웨이브부터 다시 합니다. 아레나 입장을 누르세요'))
  $('#start').focus({ preventScroll: true })
})
$('#start').addEventListener('click', () => begin())
$('#over-retry').addEventListener('click', () => {
  if (performance.now() - phaseAt < 400) return
  if (phase === 'end') return begin()
  begin(startSnap?.wave > 1 ? startSnap : null)
})
$('#over-first').addEventListener('click', () => {
  const all = { ...store.read(SAVE_KEY, {}) }
  delete all[diff]
  store.write(SAVE_KEY, all)
  startSnap = null
  begin()
})
for (const b of diffBtns) {
  b.addEventListener('click', () => {
    if (diff === b.dataset.diff) return
    diff = b.dataset.diff
    store.write(DIFF_KEY, diff)
    toMenu()
  })
}

function setMode(next) {
  if (next === mode) return
  mode = next
  store.write(MODE_KEY, mode)
  hall.show('90s')
  toMenu()
}
modeBtns['90s'].addEventListener('click', () => setMode('90s'))
modeBtns.practice.addEventListener('click', () => setMode('practice'))
againBtn.addEventListener('click', () => {
  toMenu()
  stage.focus({ preventScroll: true })
})
camBtn.addEventListener('click', () => {
  camMode = camMode === 'quarter' ? 'shoulder' : 'quarter'
  camBtn.textContent = camMode === 'quarter' ? t('시점: 위에서') : t('시점: 뒤에서')
  stage.focus({ preventScroll: true })
})

/* ---------- 입력: 자판·마우스 (PC) ---------- */
const keys = new Set()
const mouse = new THREE.Vector2(0, 0)
let mouseAim = false // 마우스가 판 위에서 움직였으면 마우스 쪽을 본다 (아니면 가는 쪽)
const raycaster = new THREE.Raycaster()
const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
const aimPoint = new THREE.Vector3()
const MOVE_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'])
const typing = (e) => e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable]')

window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || typing(e)) return
  const onControl = e.target instanceof Element && e.target.closest('button, a')
  if (e.code === 'KeyM' && !e.repeat) return soundBtn.click()
  if (phase === 'upgrade' && /^Digit[1-3]$/.test(e.code)) {
    e.preventDefault()
    return pickUpgrade(Number(e.code.slice(5)) - 1)
  }
  if (phase === 'menu' && askBox.hidden && (e.code === 'Enter' || e.code === 'Space') && !onControl) {
    e.preventDefault()
    return begin()
  }
  if (phase !== 'play') return
  if (MOVE_KEYS.has(e.code) || e.code === 'Space') e.preventDefault() // 화면이 밀리지 않게
  keys.add(e.code)
  if (e.repeat) return
  if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') dash()
  if (e.code === 'KeyE' || e.code === 'KeyF') shootBow(false)
  if (e.code === 'KeyJ' || e.code === 'KeyK') swordAttack()
})
window.addEventListener('keyup', (e) => keys.delete(e.code))
window.addEventListener('blur', () => {
  keys.clear()
  stickVec.set(0, 0)
  slashHeld = false
})

const canvasRect = () => renderer.domElement.getBoundingClientRect()
stage.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return
  const r = canvasRect()
  mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1
  mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1
  mouseAim = true
})
stage.addEventListener('pointerleave', (e) => {
  if (e.pointerType === 'mouse') mouseAim = false
})
stage.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse' || phase !== 'play') return
  if (e.target instanceof Element && e.target.closest('button')) return
  stage.focus({ preventScroll: true })
  if (e.button === 0) swordAttack()
  if (e.button === 2) {
    bowCharging = true
    bowChargeTime = 0
  }
})
window.addEventListener('pointerup', (e) => {
  if (e.pointerType === 'mouse' && e.button === 2 && bowCharging) releaseBow()
})
stage.addEventListener('contextmenu', (e) => e.preventDefault())

/* ---------- 입력: 손가락 (휴대폰) - 왼쪽은 끌어서 움직이는 막대, 오른쪽은 베기·대시·활 ---------- */
let touchUi = window.matchMedia?.('(pointer: coarse)').matches ?? false
const stickVec = new THREE.Vector2(0, 0) // x: 오른쪽, y: 화면 위쪽. 길이 0~1
let stickId = null
let stickFrom = null
let slashHeld = false
const STICK_R = 46

function useTouch() {
  if (touchUi) return
  touchUi = true
  showOverlays()
}
stage.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse') return
  useTouch()
  if (phase !== 'play' || stickId !== null) return
  if (e.target instanceof Element && e.target.closest('button')) return
  const r = stage.getBoundingClientRect()
  if (e.clientX - r.left > r.width * 0.6) {
    // 오른쪽 빈 곳을 누르면 베기 (단추를 정확히 안 눌러도 되게)
    swordAttack()
    return
  }
  e.preventDefault()
  stickId = e.pointerId
  stickFrom = { x: e.clientX, y: e.clientY }
  try {
    stage.setPointerCapture(e.pointerId)
  } catch {}
  stick.style.left = `${e.clientX - r.left}px`
  stick.style.top = `${e.clientY - r.top}px`
  stick.classList.add('on')
  knob.style.transform = 'translate(-50%, -50%)'
})
stage.addEventListener('pointermove', (e) => {
  if (e.pointerId !== stickId) return
  let dx = e.clientX - stickFrom.x
  let dy = e.clientY - stickFrom.y
  const len = Math.hypot(dx, dy)
  if (len > STICK_R) {
    dx = (dx / len) * STICK_R
    dy = (dy / len) * STICK_R
  }
  knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`
  const mag = Math.min(1, len / STICK_R)
  stickVec.set(len > 4 ? (dx / Math.max(1, Math.hypot(dx, dy))) * mag : 0, len > 4 ? (-dy / Math.max(1, Math.hypot(dx, dy))) * mag : 0)
})
function endStick(e) {
  if (e.pointerId !== stickId) return
  stickId = null
  stickVec.set(0, 0)
  stick.classList.remove('on')
}
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) stage.addEventListener(type, endStick)

function holdButton(id, down, upFn) {
  const b = $(id)
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault()
    e.stopPropagation()
    useTouch()
    try {
      b.setPointerCapture(e.pointerId)
    } catch {}
    b.classList.add('down')
    down()
  })
  const release = () => {
    if (!b.classList.contains('down')) return
    b.classList.remove('down')
    upFn?.()
  }
  b.addEventListener('pointerup', release)
  b.addEventListener('pointercancel', release)
  b.addEventListener('lostpointercapture', release)
  b.addEventListener('contextmenu', (e) => e.preventDefault())
}
holdButton('#t-slash', () => {
  slashHeld = true
  swordAttack()
}, () => (slashHeld = false))
holdButton('#t-dash', () => dash())
holdButton('#t-bow', () => {
  if (!up.bowUnlocked) return comment(t('활은 웨이브를 깨고 강화에서 얻을 수 있어요'))
  bowCharging = true
  bowChargeTime = 0
}, () => {
  if (bowCharging) releaseBow()
})

/* ---------- 행동 ---------- */
const forwardOf = (robot) => new THREE.Vector3(Math.sin(robot.mesh.rotation.y), 0, Math.cos(robot.mesh.rotation.y))

// 손가락으로 할 때는 가장 가까운 로봇 쪽으로 몸을 돌려 준다 (방향을 따로 잡을 수 없으니)
function faceNearest(maxDist) {
  if (!player || mouseAim) return null
  let best = null
  let bestD = maxDist
  for (const e of enemies) {
    if (!e.alive) continue
    const d = Math.hypot(e.mesh.position.x - player.mesh.position.x, e.mesh.position.z - player.mesh.position.z)
    if (d < bestD) {
      bestD = d
      best = e
    }
  }
  if (best) player.mesh.rotation.y = Math.atan2(best.mesh.position.x - player.mesh.position.x, best.mesh.position.z - player.mesh.position.z)
  return best
}

function swordAttack() {
  if (phase !== 'play' || !player || !player.alive || player.swing > 0) return
  const radius = 3.8 * up.swordLen
  faceNearest(radius + 3)
  player.swing = 0.22
  player.swingDir = -player.swingDir
  sfx.swing(up.fireSword)
  spawnTrail(player.mesh.position, player.mesh.rotation.y, radius, up.fireSword)
  const forward = forwardOf(player)
  for (const e of enemies) {
    if (!e.alive) continue
    const to = new THREE.Vector3().subVectors(e.mesh.position, player.mesh.position)
    to.y = 0
    const dist = to.length()
    if (dist > radius + e.radius) continue
    const dir = dist > 0.001 ? to.normalize() : forward
    if (forward.dot(dir) < -0.2 && dist >= 1.8) continue
    if (up.fireSword) e.burn = 2.0
    const order = ['leftArm', 'rightArm', 'leftLeg', 'rightLeg', 'head', 'torso']
    const alive = order.filter((p) => e.parts[p]?.alive)
    if (!alive.length) continue
    const hit = Math.random() < 0.45 ? (e.parts.head.alive ? 'head' : 'torso') : alive[Math.floor(Math.random() * alive.length)]
    cutPart(e, hit)
  }
}

function releaseBow() {
  const charged = bowChargeTime >= 0.35
  bowCharging = false
  bowChargeTime = 0
  if (phase === 'play') shootBow(charged)
}

function shootBow(charged) {
  if (phase !== 'play' || !player || !player.alive || !up.bowUnlocked || player.bowCooldown > 0) return
  const cost = charged ? 14 : 6
  if (player.energy < cost) return
  if (!lockedEnemy) lockedEnemy = faceNearest(34)
  player.energy -= cost
  player.bowCooldown = up.bowCooldown
  sfx.bow()
  const dir = lockedEnemy?.alive
    ? new THREE.Vector3(lockedEnemy.mesh.position.x - player.mesh.position.x, 0, lockedEnemy.mesh.position.z - player.mesh.position.z).normalize()
    : forwardOf(player)
  const s = charged ? 0.24 : 0.18
  const arrow = new THREE.Mesh(box(s, s, charged ? 2.1 : 1.5), mat('basic', charged ? 0xffaa00 : 0x22d3ee))
  arrow.position.set(player.mesh.position.x, 1.75, player.mesh.position.z).addScaledVector(dir, 1.2)
  arrow.rotation.y = Math.atan2(dir.x, dir.z)
  scene.add(arrow)
  projectiles.push({ mesh: arrow, vel: dir.multiplyScalar(charged ? 62 : 52), mine: true, pierce: charged, hit: new Set(), life: 2.2 })
}

// 지금 가려는 방향 (자판 + 막대). 월드 기준: 화면 위쪽이 -z
function moveInput() {
  const v = new THREE.Vector3()
  if (keys.has('KeyW') || keys.has('ArrowUp')) v.z -= 1
  if (keys.has('KeyS') || keys.has('ArrowDown')) v.z += 1
  if (keys.has('KeyA') || keys.has('ArrowLeft')) v.x -= 1
  if (keys.has('KeyD') || keys.has('ArrowRight')) v.x += 1
  if (v.lengthSq() > 0) return v.normalize()
  if (stickVec.lengthSq() > 0) return new THREE.Vector3(stickVec.x, 0, -stickVec.y)
  return v
}

function dash() {
  if (phase !== 'play' || !player || !player.alive || player.dashCooldown > 0 || player.energy < 20) return
  const m = moveInput()
  player.dashDir.copy(m.lengthSq() > 0 ? m.normalize() : forwardOf(player))
  player.dashTimer = 0.22
  player.dashCooldown = up.dashCooldown
  player.invuln = 0.35 // 대시 중에는 맞지 않는다
  player.energy -= 20
  sfx.dash()
  spawnDebris(player.mesh.position, 0x22d3ee, 6, true)
}

/* ---------- 한 프레임 ---------- */
function resolveBounds(ent) {
  const pos = ent.mesh.position
  const dist = Math.hypot(pos.x, pos.z)
  const maxR = ARENA_RADIUS - 2
  if (dist > maxR) {
    pos.x = (pos.x / dist) * maxR
    pos.z = (pos.z / dist) * maxR
  }
  for (const p of pillars) {
    const dx = pos.x - p.x
    const dz = pos.z - p.z
    const d = Math.hypot(dx, dz)
    const minD = p.radius + ent.radius
    if (d < minD && d > 0.001) {
      pos.x = p.x + (dx / d) * minD
      pos.z = p.z + (dz / d) * minD
    }
  }
  const r = Math.hypot(pos.x, pos.z)
  if (r < LAVA_RADIUS && ent.invuln <= 0 && ent.alive) {
    if (!ent.isPlayer) return killRobot(ent)
    if (ent.dashTimer > 0) return
    if (cfg().lavaInstantKill) return killRobot(ent)
    const nx = r > 0.001 ? pos.x / r : 0
    const nz = r > 0.001 ? pos.z / r : 1
    pos.x = nx * (LAVA_RADIUS + 1.8)
    pos.z = nz * (LAVA_RADIUS + 1.8)
    ent.invuln = 0.8
    shakeAmt = 0.45
    sfx.hit()
    spawnDebris(pos, 0xff4500, 12, true)
    comment(t('앗 뜨거! 용암에서 아슬아슬하게 튕겨 나왔습니다!'))
  }
}

function updatePlayer(dt) {
  if (!player || !player.alive) return
  player.energy = Math.min(up.maxEnergy, player.energy + up.energyRegen * dt)
  if (player.dashCooldown > 0) player.dashCooldown -= dt
  if (player.invuln > 0) player.invuln -= dt
  if (player.bowCooldown > 0) player.bowCooldown -= dt
  // 부활 직후 무적일 때 깜빡인다
  player.mesh.visible = player.invuln > 0.4 && player.dashTimer <= 0 ? Math.floor(player.invuln * 10) % 2 === 0 : true

  const m = moveInput()
  if (player.dashTimer > 0) {
    player.dashTimer -= dt
    player.mesh.position.addScaledVector(player.dashDir, 28 * dt)
  } else if (m.lengthSq() > 0) {
    const legs = player.parts.leftLeg.alive && player.parts.rightLeg.alive ? 1 : 0.6
    player.mesh.position.addScaledVector(m, player.speed * legs * dt)
    player.walk += dt * 14
    player.parts.leftLeg.group.rotation.x = Math.sin(player.walk) * 0.55
    player.parts.rightLeg.group.rotation.x = -Math.sin(player.walk) * 0.55
  } else {
    player.parts.leftLeg.group.rotation.x *= 0.85
    player.parts.rightLeg.group.rotation.x *= 0.85
  }
  resolveBounds(player)
  if (!player || !player.alive) return

  // 바라보는 쪽: 마우스가 판 위에 있으면 마우스 쪽, 아니면 가는 쪽
  if (mouseAim) {
    raycaster.setFromCamera(mouse, camera)
    if (raycaster.ray.intersectPlane(ground, aimPoint)) {
      player.mesh.rotation.y = Math.atan2(aimPoint.x - player.mesh.position.x, aimPoint.z - player.mesh.position.z)
    }
  } else if (m.lengthSq() > 0 && player.swing <= 0) {
    const want = Math.atan2(m.x, m.z)
    let diffA = want - player.mesh.rotation.y
    diffA = Math.atan2(Math.sin(diffA), Math.cos(diffA))
    player.mesh.rotation.y += diffA * Math.min(1, dt * 14)
  }

  if (player.swing > 0) {
    player.swing -= dt
    const k = 1 - player.swing / 0.22
    player.parts.rightArm.group.rotation.x = -1.1 + Math.sin(k * Math.PI) * 1.6
    player.parts.rightArm.group.rotation.y = player.swingDir * (k - 0.5) * 1.8
  } else {
    player.parts.rightArm.group.rotation.x *= 0.8
    player.parts.rightArm.group.rotation.y *= 0.8
    if (slashHeld) swordAttack()
  }
  if (bowCharging) bowChargeTime = Math.min(0.6, bowChargeTime + dt)
  updateAim()
}

// 활: 앞쪽 약 30도 안의 가장 가까운 로봇을 저절로 겨누고 레이저로 보여 준다
function updateAim() {
  if (!player || !player.alive || !up.bowUnlocked || phase !== 'play') {
    aimLaser.visible = false
    lockedEnemy = null
    return
  }
  const pPos = player.mesh.position
  const fwd = forwardOf(player)
  let best = null
  let bestScore = Infinity
  for (const e of enemies) {
    if (!e.alive) continue
    const to = new THREE.Vector3().subVectors(e.mesh.position, pPos)
    to.y = 0
    const d = to.length()
    if (d > 34 || d < 0.2) continue
    const dot = fwd.dot(to.normalize())
    if (dot >= 0.86) {
      const score = d * (1.25 - dot)
      if (score < bestScore) {
        bestScore = score
        best = e
      }
    }
  }
  lockedEnemy = best
  const start = new THREE.Vector3(pPos.x, 1.75, pPos.z)
  const end = best ? new THREE.Vector3(best.mesh.position.x, 1.75, best.mesh.position.z) : start.clone().addScaledVector(fwd, 18)
  aimLaser.material.color.setHex(best ? (bowCharging ? 0xff4500 : 0xfbbf24) : 0x22d3ee)
  const a = aimLaser.geometry.attributes.position.array
  a[0] = start.x; a[1] = start.y; a[2] = start.z
  a[3] = end.x; a[4] = end.y; a[5] = end.z
  aimLaser.geometry.attributes.position.needsUpdate = true
  aimLaser.visible = true
}

function updateEnemies(dt) {
  if (!player || !player.alive) return
  const c = cfg()
  const slow = shell.isEasy() ? 0.8 : 1 // 여유모드는 로봇이 조금 느리다
  for (const e of enemies) {
    if (!e.alive) continue
    if (e.burn > 0) {
      e.burn -= dt
      if (Math.random() < 0.2) spawnDebris(e.mesh.position, 0xff4500, 1, true)
      if (e.burn <= 0) {
        cutPart(e, 'torso')
        if (!e.alive) continue
      }
    }
    if (!player || !player.alive) return
    const toP = new THREE.Vector3().subVectors(player.mesh.position, e.mesh.position)
    toP.y = 0
    const dist = toP.length()
    e.mesh.rotation.y = Math.atan2(toP.x, toP.z)
    if (e.attackCooldown > 0) e.attackCooldown -= dt * slow
    const legs = e.parts.leftLeg.alive && e.parts.rightLeg.alive ? 1 : 0.5

    if (e.telegraph > 0) {
      e.telegraph -= dt * slow
      if (e.ring) {
        e.ring.material.opacity = 0.45 + Math.sin(e.telegraph * 28) * 0.35
        e.ring.scale.setScalar(1 + (1 - e.telegraph / c.telegraphTime) * 0.6)
      }
      if (e.telegraph <= 0) {
        if (e.ring) e.ring.material.opacity = 0
        if (e.type === 'archer') {
          e.attackCooldown = 2.8
          const dir = toP.clone().normalize()
          const arrow = new THREE.Mesh(box(0.18, 0.18, 1.9), mat('basic', 0xfacc15))
          arrow.position.set(e.mesh.position.x, 1.8, e.mesh.position.z).addScaledVector(dir, 1.2)
          arrow.rotation.y = e.mesh.rotation.y
          scene.add(arrow)
          projectiles.push({ mesh: arrow, vel: dir.multiplyScalar(c.arrowSpeed * slow), mine: false, life: 3.5 })
        } else {
          e.attackCooldown = e.type === 'hammer' ? 2.1 : 1.4
          e.swing = 0.25
          if (player.invuln <= 0 && dist <= (e.type === 'hammer' ? 3.8 : 2.8)) killRobot(player)
        }
      }
      resolveBounds(e)
      continue
    }
    if (e.ring) e.ring.material.opacity = 0

    if (e.type === 'archer') {
      // 궁수는 거리를 두고 쏜다
      if (dist > 14) e.mesh.position.addScaledVector(toP.clone().normalize(), e.speed * legs * slow * dt)
      else if (dist < 8) e.mesh.position.addScaledVector(toP.clone().normalize(), -e.speed * 0.7 * legs * slow * dt)
      if (e.attackCooldown <= 0 && e.parts.rightArm.alive) e.telegraph = c.telegraphTime
    } else {
      const stop = e.type === 'hammer' ? 3.3 : 2.4
      if (dist > stop) {
        e.mesh.position.addScaledVector(toP.clone().normalize(), e.speed * legs * slow * dt)
        e.walk += dt * 10
        e.parts.leftLeg.group.rotation.x = Math.sin(e.walk) * 0.45
        e.parts.rightLeg.group.rotation.x = -Math.sin(e.walk) * 0.45
      } else if (e.attackCooldown <= 0 && e.parts.rightArm.alive) e.telegraph = c.telegraphTime
    }
    if (e.swing > 0) {
      e.swing -= dt
      e.parts.rightArm.group.rotation.x = -1.4 + (1 - e.swing / 0.25) * 1.8
    } else e.parts.rightArm.group.rotation.x *= 0.85
    resolveBounds(e)
  }
}

function updateProjectiles(dt) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i]
    p.life -= dt
    p.mesh.position.addScaledVector(p.vel, dt)
    let gone = false
    if (p.mine) {
      for (const e of enemies) {
        if (!e.alive || p.hit.has(e)) continue
        const d = p.mesh.position.distanceTo(e.mesh.position.clone().add(new THREE.Vector3(0, 1.6, 0)))
        if (d < e.radius + 1.15) {
          p.hit.add(e)
          cutPart(e, Math.random() < 0.55 ? 'head' : 'torso')
          if (!p.pierce) {
            gone = true
            break
          }
        }
      }
    } else if (player && player.alive && player.invuln <= 0) {
      if (p.mesh.position.distanceTo(player.mesh.position.clone().add(new THREE.Vector3(0, 1.5, 0))) < player.radius + 0.55) {
        killRobot(player)
        gone = true
      }
    }
    // 기둥에 맞으면 사라진다 (숨을 수 있게)
    if (!gone && pillars.some((pl) => Math.hypot(p.mesh.position.x - pl.x, p.mesh.position.z - pl.z) < pl.radius - 0.2)) gone = true
    if (gone || p.life <= 0) {
      scene.remove(p.mesh)
      projectiles.splice(i, 1)
    }
  }
}

function updateEffects(dt) {
  for (let i = debris.length - 1; i >= 0; i--) {
    const d = debris[i]
    d.life -= dt
    d.vel.y -= 28 * dt
    d.mesh.position.addScaledVector(d.vel, dt)
    d.mesh.rotation.x += d.rot.x * dt
    d.mesh.rotation.y += d.rot.y * dt
    if (d.mesh.position.y < 0.12) {
      d.mesh.position.y = 0.12
      d.vel.y *= -0.35
      d.vel.x *= 0.75
      d.vel.z *= 0.75
    }
    if (d.life < 0.4) d.mesh.scale.setScalar(Math.max(0.01, d.size * (d.life / 0.4)))
    if (d.life <= 0) {
      scene.remove(d.mesh)
      debris.splice(i, 1)
    }
  }
  for (let i = slashTrails.length - 1; i >= 0; i--) {
    const s = slashTrails[i]
    s.life -= dt
    s.mesh.material.opacity = Math.max(0, s.life / s.max)
    if (s.life <= 0) {
      scene.remove(s.mesh)
      s.mesh.geometry.dispose()
      s.mesh.material.dispose()
      slashTrails.splice(i, 1)
    }
  }
}

const camTarget = new THREE.Vector3()
function updateCamera(dt) {
  const at = player && player.alive ? player.mesh.position : camTarget
  camTarget.copy(at)
  // 세로로 긴 화면(휴대폰)은 조금 더 멀리서 본다
  const far = camera.aspect < 1 ? 1.35 : 1
  const rotY = player ? player.mesh.rotation.y : 0
  const want = camMode === 'quarter'
    ? new THREE.Vector3(at.x, 19 * far, at.z + 15 * far)
    : new THREE.Vector3(at.x - Math.sin(rotY) * 10 * far, 7.5 * far, at.z - Math.cos(rotY) * 10 * far)
  camera.position.lerp(want, Math.min(1, dt * 7))
  if (shakeAmt > 0 && !calm()) {
    camera.position.x += (Math.random() - 0.5) * shakeAmt
    camera.position.y += (Math.random() - 0.5) * shakeAmt
  }
  shakeAmt = Math.max(0, shakeAmt - dt * 2.5)
  camera.lookAt(at.x, 1.4, at.z)
}

// HUD: 남은 클론·부스터 에너지·무기 표
let hudKey = ''
function updateHud() {
  const e = player ? Math.min(100, Math.round((player.energy / up.maxEnergy) * 100)) : 0
  $('#energy-fill').style.width = `${e}%`
  const key = `${up.clones}|${up.bowUnlocked}|${up.fireSword}`
  if (key === hudKey) return
  hudKey = key
  $('#clones').textContent = up.clones > 0 ? '🤖'.repeat(Math.min(up.clones, 8)) : '—'
  $('#clones').setAttribute('aria-label', t('남은 클론 {n}', { n: up.clones }))
  $('#badge-bow').hidden = !up.bowUnlocked
  $('#badge-fire').hidden = !up.fireSword
  $('#t-bow').classList.toggle('locked', !up.bowUnlocked)
}

let last = 0
function frame(now) {
  requestAnimationFrame(frame)
  const dt = Math.min(0.05, Math.max(0, (now - (last || now)) / 1000))
  last = now
  if (hitstop > 0) {
    hitstop -= dt
    renderer.render(scene, camera)
    return
  }
  if (phase === 'play') {
    updatePlayer(dt)
    updateEnemies(dt)
    updateProjectiles(dt)
    if (run90 && !run90.finished && remainingMs(ninety, now) <= 0) finish90(false)
  }
  updateEffects(dt)
  updateCamera(dt)
  updateHud()
  showBar()
  if (is90()) {
    const live = run90 ? (run90.finished ? finalScore : score90({ kills, parts, banked: run90.banked, clones: up.clones, alive: !!player?.alive })) : 0
    ninetyBar.update(ninety, now, t('{n}점', { n: fmt(live) }))
  }
  if (!share.shown && now - phaseAt > END_MS) {
    if (phase === 'end') share.show({ mode, headline: t('{n}점', { n: fmt(finalScore) }), detail: t('90초 · {n}웨이브 · 처치 {k}', { n: wave, k: fmt(kills) }), shot })
    else if (phase === 'over') share.show({ mode, headline: t('{n}웨이브 도달', { n: wave }), detail: t('{d} · 처치 {k} · 절단 {p}', { d: t(cfg().label), k: fmt(kills), p: fmt(parts) }), shot })
  }
  renderer.render(scene, camera)
}

// 공유 카드에 넣을 그림: 지금 아레나 화면
function shot() {
  renderer.render(scene, camera)
  const src = renderer.domElement
  const cv = document.createElement('canvas')
  cv.width = src.width
  cv.height = src.height
  cv.getContext('2d').drawImage(src, 0, 0)
  return cv
}

document.addEventListener('visibilitychange', () => {
  last = 0
  keys.clear()
  if (!run90 || run90.finished || phase !== 'play') return
  if (document.hidden) pauseNinety(ninety, performance.now())
  else startNinety(ninety, performance.now())
})

try {
  initScene()
} catch (err) {
  // WebGL 을 못 쓰는 브라우저 (오래된 기기·그래픽 끔)
  menuBox.innerHTML = `<p class="vx-lead">${t('이 브라우저에서는 3D 그림을 그릴 수 없어요. 다른 브라우저나 기기로 열어 주세요.')}</p><p class="vx-keys"></p>`
  menuBox.querySelector('.vx-keys').textContent = String(err?.message ?? err).slice(0, 160)
  throw err
}
new ResizeObserver(fitRenderer).observe(stage)
$('#ver').textContent = `v${VERSION}`
camBtn.textContent = t('시점: 위에서')
hall.show('90s')
toMenu()
requestAnimationFrame(frame)
