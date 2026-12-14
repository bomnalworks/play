// 게임 효과음 - 소리 파일 없이 그때그때 만든다 (모든 게임이 같이 쓴다)
//
// 가락은 [주파수(Hz), 길이(초), 시작 시각(ms)] 의 목록으로 적는다.
// 켜고 끈 상태는 이 브라우저에만 남는다.
import { store } from './browser.js'
import { makeT } from './lang.js'
import * as dicts from './strings.js'

const t = makeT(dicts)

// 다 해냈을 때 빵빠레 - 게임마다 같은 소리로 끝나게 한곳에 둔다
export const FANFARE = [
  [523, 0.12, 0], [659, 0.12, 110], [784, 0.12, 220], [1047, 0.3, 330],
  [784, 0.1, 620], [1047, 0.42, 730],
]

// 전문가 모드 시계 - '눌러서 시작'과 '시간이 다 됐어요' (시간 제한이 있는 게임이 같이 쓴다)
export const GO = [[659, 0.06, 0], [880, 0.09, 90]]
export const TIME_UP = [[392, 0.09, 0], [330, 0.09, 140], [262, 0.14, 280]]

export function createSound(storeKey, tunes) {
  let audio = null
  let on = store.read(storeKey, true) !== false

  function tone(freq, dur, type = 'triangle', vol = 0.08) {
    if (!on) return
    try {
      audio ??= new (window.AudioContext ?? window.webkitAudioContext)()
      if (audio.state === 'suspended') audio.resume()
      const now = audio.currentTime
      const osc = audio.createOscillator()
      const overtone = audio.createOscillator()
      const filter = audio.createBiquadFilter()
      const gain = audio.createGain()
      const overGain = audio.createGain()

      osc.type = type
      osc.frequency.setValueAtTime(freq, now)
      overtone.type = 'sine'
      overtone.frequency.setValueAtTime(freq * 2, now)

      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(3200, now)

      // 부드러운 어택·감쇠로 거친 클릭음 없이 맑고 탄력 있는 오락실 사운드
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.linearRampToValueAtTime(vol, now + 0.008)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur)

      overGain.gain.setValueAtTime(0.0001, now)
      overGain.gain.linearRampToValueAtTime(vol * 0.28, now + 0.008)
      overGain.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.75)

      osc.connect(filter).connect(gain).connect(audio.destination)
      overtone.connect(overGain).connect(audio.destination)
      osc.start(now)
      overtone.start(now)
      osc.stop(now + dur + 0.01)
      overtone.stop(now + dur + 0.01)
    } catch {
      /* 소리는 못 나도 놀이는 그대로 된다 */
    }
  }

  return {
    get on() {
      return on
    },
    toggle() {
      on = !on
      store.write(storeKey, on)
      if (on) tone(880, 0.08)
      return on
    },
    play(name) {
      for (const [freq, dur, at] of tunes[name] ?? []) setTimeout(() => tone(freq, dur), at)
    },
  }
}

// 켜짐/꺼짐 버튼 하나를 이 소리에 붙인다. 글자와 aria 규약을 여기서만 정한다.
export function bindSoundButton(button, sound) {
  const show = () => {
    button.textContent = sound.on ? t('소리 켜짐') : t('소리 꺼짐')
    button.setAttribute('aria-pressed', String(sound.on))
  }
  button.addEventListener('click', () => {
    sound.toggle()
    show()
  })
  show()
}
