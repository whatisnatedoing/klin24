// One soundtrack, one optional voice-note track, both through Web Audio so volume works on iPhones too
// (iOS ignores element.volume). Everything here is safe to call before the user has tapped "Begin".
import { CONFIG } from '../data/config.js'
import { url } from '../data/manifest.js'

let ctx = null
let music = null
let musicGain = null
let voice = null
let voiceGain = null
const st = { muted: false, env: 0.6, duck: 1, started: false }

function target() {
  return st.muted ? 0 : CONFIG.musicVolume * st.env * st.duck
}

function apply(time = 0.5) {
  if (musicGain && ctx) musicGain.gain.setTargetAtTime(target(), ctx.currentTime, time)
  else if (music) music.volume = Math.max(0, Math.min(1, target()))
  if (voiceGain && ctx) voiceGain.gain.setTargetAtTime(st.muted ? 0 : 1, ctx.currentTime, 0.2)
}

export const audio = {
  init() {
    if (music) return
    music = new Audio(url('song.mp3'))
    music.loop = true
    music.preload = 'auto'
    music.setAttribute('playsinline', '')
    if (CONFIG.voice) {
      voice = new Audio(url(CONFIG.voice))
      voice.preload = 'auto'
      voice.setAttribute('playsinline', '')
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext
      ctx = new AC()
      musicGain = ctx.createGain()
      musicGain.gain.value = 0
      ctx.createMediaElementSource(music).connect(musicGain).connect(ctx.destination)
      if (voice) {
        voiceGain = ctx.createGain()
        voiceGain.gain.value = 1
        ctx.createMediaElementSource(voice).connect(voiceGain).connect(ctx.destination)
      }
    } catch {
      ctx = null
      musicGain = null
    }
  },

  // Must run inside the tap handler.
  start() {
    this.init()
    if (ctx && ctx.state === 'suspended') ctx.resume()
    music.currentTime = 0
    const p = music.play()
    if (p && p.catch) p.catch(() => {})
    st.started = true
    apply(1.6)
  },

  setEnv(v) {
    st.env = v
    if (st.started) apply(0.8)
  },

  setMuted(m) {
    st.muted = m
    apply(0.25)
  },

  playVoice() {
    if (!voice || !st.started) return
    st.duck = 0.22
    apply(0.5)
    voice.currentTime = 0
    const p = voice.play()
    if (p && p.catch) p.catch(() => {})
  },

  stopVoice() {
    st.duck = 1
    apply(0.9)
    if (voice) voice.pause()
  },
}
