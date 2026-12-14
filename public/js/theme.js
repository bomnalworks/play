// Theme & accessibility preference synced early before paint (prevents FOUC)
;(() => {
  const KEY = 'bomnal-play-theme'
  const A11Y_KEY = 'bomnal-a11y-v1'

  function readSaved() {
    try {
      return localStorage.getItem(KEY)
    } catch {
      return null
    }
  }
  function save(val) {
    try {
      localStorage.setItem(KEY, val)
    } catch {}
  }
  function readLargeText() {
    try {
      return Boolean(JSON.parse(localStorage.getItem(A11Y_KEY) || '{}')?.largeText)
    } catch {
      return false
    }
  }
  function isDarkNow() {
    const saved = readSaved()
    if (saved === 'dark') return true
    if (saved === 'light') return false
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
  }
  function apply(dark) {
    document.documentElement.classList.toggle('dark', dark)
    document.documentElement.classList.toggle('light', !dark)
    const btn = document.getElementById('theme-toggle')
    if (btn) btn.textContent = dark ? (btn.dataset.dark || 'Light') : (btn.dataset.light || 'Dark')
  }

  apply(isDarkNow())
  document.documentElement.classList.toggle('bn-large-text', readLargeText())

  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('theme-toggle')
    if (!btn) return
    apply(isDarkNow())
    btn.addEventListener('click', () => {
      const next = !document.documentElement.classList.contains('dark')
      save(next ? 'dark' : 'light')
      apply(next)
    })
  })
})()
