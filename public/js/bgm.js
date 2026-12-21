// 봄날 운세 오락실 배경음악(BGM) 신시사이저 - 음원 파일 없이 Web Audio 로 따뜻한 레트로 멜로디를 연주한다.
//
// 4가지 게임 분위기별 테마:
//   - arcade : 경쾌한 오락실 모험 (너구리 · 뱀 · 숫자 행진 · 복셀 슬래셔)
//   - sky    : 몽환적 활공 (종이비행기)
//   - puzzle : 포근한 오르골/로파이 퍼즐 (블록 · 화살 · 물감 · 나사 · 주차장 · 스도쿠 · 짝맞추기 · 꽃밭)
//   - board  : 경쾌한 보드게임 리듬 (리버시 · 틱택토)
import { store } from './browser.js'

const BGM_KEY = 'bomnal-bgm-v1'

// MIDI 노트 번호 -> 주파수(Hz)
const hz = (n) => 440 * Math.pow(2, (n - 69) / 12)

// 16스텝(또는 32스텝) 루프 패턴: 0은 쉼표
const TRACKS = {
  // 경쾌한 8비트 봄날 모험 테마 (C Major, 132 BPM)
  arcade: {
    bpm: 132,
    wave: 'triangle',
    bassWave: 'sine',
    vol: 0.055,
    lead: [
      72, 0, 76, 79, 84, 0, 79, 76,
      74, 0, 77, 81, 79, 0, 76, 0,
      72, 0, 76, 79, 86, 0, 84, 79,
      81, 79, 76, 74, 72, 0, 0, 0,
    ],
    bass: [
      48, 0, 55, 0, 48, 0, 55, 0,
      50, 0, 55, 0, 43, 0, 55, 0,
      48, 0, 55, 0, 45, 0, 52, 0,
      53, 0, 55, 0, 48, 0, 55, 0,
    ],
    beat: [1, 0, 2, 0, 1, 0, 2, 2, 1, 0, 2, 0, 1, 0, 2, 0],
  },

  // 몽환적 활공 테마 (F Major / D Minor 아르페지오, 112 BPM)
  sky: {
    bpm: 112,
    wave: 'sine',
    bassWave: 'triangle',
    vol: 0.06,
    lead: [
      69, 72, 77, 81, 77, 72, 76, 79,
      74, 77, 81, 86, 81, 77, 72, 0,
      70, 74, 77, 82, 77, 74, 72, 76,
      79, 76, 72, 74, 69, 0, 72, 0,
    ],
    bass: [
      53, 0, 0, 0, 53, 0, 57, 0,
      50, 0, 0, 0, 50, 0, 53, 0,
      46, 0, 0, 0, 48, 0, 52, 0,
      53, 0, 57, 0, 53, 0, 0, 0,
    ],
    beat: [1, 0, 0, 2, 0, 0, 2, 0, 1, 0, 0, 2, 0, 2, 0, 0],
  },

  // 포근한 오르골/로파이 퍼즐 그루브 (G Major 펜타토닉, 92 BPM)
  puzzle: {
    bpm: 92,
    wave: 'sine',
    bassWave: 'sine',
    vol: 0.05,
    lead: [
      74, 0, 79, 0, 83, 0, 81, 79,
      76, 0, 0, 74, 71, 0, 74, 0,
      72, 0, 76, 0, 79, 0, 76, 74,
      71, 0, 74, 0, 67, 0, 0, 0,
    ],
    bass: [
      55, 0, 0, 0, 50, 0, 0, 0,
      52, 0, 0, 0, 47, 0, 0, 0,
      48, 0, 0, 0, 52, 0, 0, 0,
      50, 0, 0, 0, 43, 0, 0, 0,
    ],
    beat: [1, 0, 0, 0, 2, 0, 0, 0, 1, 0, 0, 0, 2, 0, 2, 0],
  },

  // 톡톡 튀는 보드게임 리듬 (A Minor / C Major, 108 BPM)
  board: {
    bpm: 108,
    wave: 'triangle',
    bassWave: 'sine',
    vol: 0.048,
    lead: [
      69, 0, 72, 76, 0, 74, 72, 0,
      71, 0, 74, 79, 0, 76, 74, 0,
      72, 0, 76, 81, 0, 79, 76, 0,
      74, 72, 71, 0, 69, 0, 0, 0,
    ],
    bass: [
      45, 0, 52, 0, 45, 0, 52, 0,
      47, 0, 55, 0, 43, 0, 50, 0,
      48, 0, 55, 0, 48, 0, 55, 0,
      50, 0, 52, 0, 45, 0, 0, 0,
    ],
    beat: [1, 0, 2, 0, 0, 0, 2, 0, 1, 0, 2, 0, 0, 2, 0, 0],
  },
}

const GAME_THEME = {
  neoguri: 'arcade',
  snake: 'arcade',
  march: 'arcade',
  voxel: 'arcade',
  plane: 'sky',
  blocks: 'puzzle',
  arrows: 'puzzle',
  pour: 'puzzle',
  screws: 'puzzle',
  parking: 'puzzle',
  sudoku: 'puzzle',
  memory: 'puzzle',
  garden: 'puzzle',
  reversi: 'board',
  tictactoe: 'board',
}

let enabled = store.read(BGM_KEY, true) !== false
let ctx = null
let master = null
let timer = 0
let stepIdx = 0
let currentTrack = null
let tempoScale = 1
let started = false
const stateListeners = new Set()

function ensureAudio() {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const AudioCtx = window.AudioContext ?? window.webkitAudioContext
    if (!AudioCtx) return null
    ctx = new AudioCtx()
    master = ctx.createGain()
    master.gain.value = enabled ? 1 : 0
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  return ctx
}

function playNote(freq, dur, wave, vol, when, filterFreq = 2200) {
  if (!ctx || !master) return
  const osc = ctx.createOscillator()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()

  osc.type = wave
  osc.frequency.setValueAtTime(freq, when)

  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(filterFreq, when)

  gain.gain.setValueAtTime(0.0001, when)
  gain.gain.linearRampToValueAtTime(vol, when + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur)

  osc.connect(filter).connect(gain).connect(master)
  osc.start(when)
  osc.stop(when + dur + 0.02)
}

function playDrum(kind, when) {
  if (!ctx || !master) return
  if (kind === 1) {
    // 부드러운 킥
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(125, when)
    osc.frequency.exponentialRampToValueAtTime(42, when + 0.09)
    gain.gain.setValueAtTime(0.05, when)
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.1)
    osc.connect(gain).connect(master)
    osc.start(when)
    osc.stop(when + 0.11)
  } else if (kind === 2) {
    // 가벼운 하이햇/우드틱
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(1400, when)
    osc.frequency.exponentialRampToValueAtTime(600, when + 0.025)
    gain.gain.setValueAtTime(0.018, when)
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.03)
    osc.connect(gain).connect(master)
    osc.start(when)
    osc.stop(when + 0.035)
  }
}

function tickStep() {
  if (!enabled || !currentTrack || (typeof document !== 'undefined' && document.hidden)) return
  const audio = ensureAudio()
  if (!audio || audio.state !== 'running') return

  const track = TRACKS[currentTrack] ?? TRACKS.puzzle
  const stepSec = (60 / (track.bpm * tempoScale)) / 2 // 8분음표
  const now = audio.currentTime + 0.01

  const leadNote = track.lead[stepIdx % track.lead.length]
  const bassNote = track.bass[stepIdx % track.bass.length]
  const drum = track.beat[stepIdx % track.beat.length]

  if (leadNote) playNote(hz(leadNote), stepSec * 1.45, track.wave, track.vol, now, 2400)
  if (bassNote) playNote(hz(bassNote), stepSec * 1.75, track.bassWave, track.vol * 0.72, now, 750)
  if (drum) playDrum(drum, now)

  stepIdx = (stepIdx + 1) % 32
  timer = setTimeout(tickStep, Math.max(95, Math.round(stepSec * 1000)))
}

function stopLoop() {
  clearTimeout(timer)
  timer = 0
}

function startLoop() {
  if (!enabled || !currentTrack || timer) return
  if (typeof document !== 'undefined' && document.hidden) return
  const audio = ensureAudio()
  if (!audio) return
  if (audio.state === 'suspended') {
    audio.resume().then(() => {
      if (enabled && currentTrack && !timer) tickStep()
    }).catch(() => {})
    return
  }
  tickStep()
}

export const isBgmOn = () => enabled

export function setBgmTempo(scale) {
  tempoScale = Math.max(0.7, Math.min(1.25, Number(scale) || 1))
}

export function toggleBgm() {
  enabled = !enabled
  store.write(BGM_KEY, enabled)
  if (master && ctx) master.gain.setTargetAtTime(enabled ? 1 : 0, ctx.currentTime, 0.04)
  if (enabled) {
    started = true
    startLoop()
  } else {
    stopLoop()
  }
  for (const fn of stateListeners) fn(enabled)
  return enabled
}

export function onBgmChange(fn) {
  stateListeners.add(fn)
  return () => stateListeners.delete(fn)
}

export function initBgm(gameId) {
  const theme = GAME_THEME[gameId]
  if (!theme) return false
  currentTrack = theme
  stepIdx = 0

  if (typeof document !== 'undefined') {
    // 브라우저 정책상 첫 사용자 입력(터치/클릭/키보드) 때 자연스럽게 배경음악 시작
    const unlock = () => {
      if (started) return
      started = true
      if (enabled) startLoop()
    }
    window.addEventListener('pointerdown', unlock, { once: true, passive: true })
    window.addEventListener('keydown', unlock, { once: true })
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopLoop()
      else if (started && enabled) startLoop()
    })
  }
  return true
}
