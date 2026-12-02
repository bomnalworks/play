// 단계 게임(화살·물감)의 '1단계부터 이어 온 기록' - 명예의 전당에 올리는 값 (통과한 단계 + 걸린 시간)
//
// 순위는 1단계부터 쉬지 않고 이어 온 판만 받는다. 링크로 건너뛴 단계, 기록을 재기 전부터 하던 단계는 세지 않는다.
// 걸린 시간 = 그 단계 판이 열려 있던 시간의 합 (실패하고 다시 한 시간 포함, 다른 탭에 가 있던 시간·통과 화면은 빼고).
// 이 브라우저(localStorage)에만 남는다.
import { store } from './browser.js'
import { stageTimeScore } from './scores-rules.js'

/**
 * key: 저장 열쇠 (게임·모드마다 따로)
 * 쓰는 법: 판을 열 때 open(level, ranked) · 실패하면 stop() · 통과하면 win(level) → 순위 값(못 세는 판이면 0)
 */
export function createRun(key) {
  let run = store.read(key, null) ?? { next: 1, ms: 0 }
  let t0 = 0 // 시간을 세기 시작한 때 (0 = 안 세는 중)
  let live = false // 지금 판이 순위에 들어가는 판인가

  function flush() {
    if (!t0) return
    const now = performance.now()
    run.ms += now - t0
    t0 = now
    store.write(key, run)
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      flush()
      t0 = 0
    } else if (live) t0 = performance.now()
  })
  window.addEventListener('pagehide', flush)

  return {
    /** 단계 판을 연다. ranked=false 면 (링크로 건너뛴 체험 판 등) 세지 않는다 */
    open(level, ranked = true) {
      flush()
      t0 = 0
      // 1단계를 새로 열면 새 기록이 시작된다 (1단계에서 실패하고 다시 하는 것은 이어서 센다)
      if (ranked && level === 1 && run.next !== 1) {
        run = { next: 1, ms: 0 }
        store.write(key, run)
      }
      live = ranked && level === run.next
      if (live && !document.hidden) t0 = performance.now()
    },
    /** 실패 - 다시 열 때까지 시간을 멈춘다 */
    stop() {
      flush()
      t0 = 0
    },
    /** 통과. 순위에 들어가는 판이면 순위 값, 아니면 0 */
    win(level) {
      if (!live || level !== run.next) return 0
      flush()
      t0 = 0
      live = false
      run.next = level + 1
      store.write(key, run)
      return stageTimeScore(level, run.ms)
    },
    /** 지금까지 걸린 시간 (ms) */
    get ms() {
      return run.ms + (t0 ? performance.now() - t0 : 0)
    },
    /** 순위에 들어가는 판인가 */
    get ranked() {
      return live
    },
  }
}
