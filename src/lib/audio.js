// No soundtrack. The only audio is the voice-note compilation (CONFIG.voice), played once from the moment she taps Open.
import { CONFIG } from '../data/config.js'
import { url } from '../data/manifest.js'

let voice = null
let muted = false

function init() {
  if (voice || !CONFIG.voice) return
  voice = new Audio(url(CONFIG.voice))
  voice.preload = 'auto'
  voice.setAttribute('playsinline', '')
}

export const audio = {
  hasVoice: !!CONFIG.voice,
  // inside the tap: unlocks playback on iOS so the scene can start it later
  unlock() {
    init()
    if (!voice) return
    voice.muted = true
    const p = voice.play()
    if (p && p.then)
      p.then(() => {
        voice.pause()
        voice.currentTime = 0
        voice.muted = muted
      }).catch(() => {
        voice.muted = muted
      })
  },
  playVoice() {
    init()
    if (!voice) return
    voice.muted = muted
    voice.currentTime = 0
    const p = voice.play()
    if (p && p.catch) p.catch(() => {})
  },
  stopVoice() {
    if (voice) voice.pause()
  },
  setMuted(m) {
    muted = m
    if (voice) voice.muted = m
  },
}
