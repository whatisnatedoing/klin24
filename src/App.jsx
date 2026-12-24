import { useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import { gsap } from './lib/gsap.js'
import { audio } from './lib/audio.js'
import { CONFIG } from './data/config.js'
import { createEngine, WEBGL_OK } from './world/engine.js'
import { createText } from './world/text.js'
import { SEGS, TOTAL } from './world/timeline.js'

export default function App() {
  const [phase, setPhase] = useState('loading') // loading | ready | in
  const [pct, setPct] = useState(0)
  const [muted, setMuted] = useState(false)
  const gate = useRef(null)
  const lenis = useRef(null)
  const canvas = useRef(null)
  const flash = useRef(null)
  const layer = useRef(null)
  const linkEl = useRef(null)
  const ruler = useRef(null)
  const eng = useRef(null)

  useEffect(() => {
    const root = document.documentElement
    root.classList.add('locked')
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)

    let engine = null
    if (WEBGL_OK) {
      try {
        engine = createEngine(canvas.current, { flash: flash.current })
        engine.resize()
      } catch (e) {
        console.warn('webgl unavailable', e)
        engine = null
      }
    }
    eng.current = engine

    const text = createText(layer.current, linkEl.current)

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const l = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9, smoothWheel: !reduce })
    lenis.current = l
    l.stop()

    let unit = ruler.current.offsetHeight / 100 || window.innerHeight / 100
    const onResize = () => {
      unit = ruler.current.offsetHeight / 100 || window.innerHeight / 100
      engine && engine.resize()
    }
    window.addEventListener('resize', onResize)

    window.__tl = { TOTAL, SEGS: SEGS.map((x) => ({ id: x.c.id, start: x.start, dwell: x.dwell, B: x.c.blocks.length })) }
    const voiceSeg = SEGS.find((s) => s.c.voice)
    let voicePlayed = false
    let scS = null
    const tick = (time, dtMs) => {
      l.raf(time * 1000)
      const raw = l.scroll / unit
      const dt = Math.min(0.1, (dtMs || 16) / 1000)
      // a little extra easing so the camera never stutters with the finger or the wheel
      if (scS === null || Math.abs(raw - scS) > 160) scS = raw
      else scS += (raw - scS) * (1 - Math.exp(-dt * 12))
      const sc = scS
      engine && engine.frame(sc, time, dt)
      text.update(sc)
      window.__sc = sc
      if (CONFIG.voice && voiceSeg) {
        if (!voicePlayed && sc > voiceSeg.start + 20 && sc < voiceSeg.dwellEnd) {
          voicePlayed = true
          audio.playVoice()
        } else if (voicePlayed && sc < voiceSeg.start - 40) {
          voicePlayed = false
          audio.stopVoice()
        }
      }
    }
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    // everything behind the gate: fonts, every picture, the first two chapters
    let done = false
    const ready = () => {
      if (done) return
      done = true
      setPct(100)
      setPhase('ready')
    }
    if (engine) engine.preload(setPct).then(ready, ready)
    else document.fonts.ready.then(ready, ready)
    const t = setTimeout(ready, 14000)

    return () => {
      clearTimeout(t)
      window.removeEventListener('resize', onResize)
      gsap.ticker.remove(tick)
      l.destroy()
      engine && engine.destroy()
    }
  }, [])

  const begin = () => {
    if (phase !== 'ready') return
    audio.unlock() // has to run inside the tap
    eng.current && eng.current.unlockVideos()
    eng.current && eng.current.enableGyro()
    const root = document.documentElement
    root.classList.add('entered')
    setPhase('in')
    gsap.to(gate.current, {
      autoAlpha: 0,
      duration: 2.2,
      ease: 'power1.inOut',
      onComplete: () => {
        root.classList.remove('locked')
        lenis.current && lenis.current.start()
      },
    })
  }

  const toggleSound = () => {
    const m = !muted
    setMuted(m)
    audio.setMuted(m)
  }

  return (
    <>
      <canvas id="gl" ref={canvas} />
      <div className="fallback" hidden={!!eng.current} />
      <div className="veil" aria-hidden="true" />
      <div className="layer" ref={layer} />
      <div className="layer">
        <div className="blk pos-c linkblk" ref={linkEl}>
          <a className="klinbtn" href={CONFIG.link.url} target="_blank" rel="noopener noreferrer">
            <span>{CONFIG.link.label}</span>
            <i>↗</i>
          </a>
          <span className="url">{CONFIG.link.shown}</span>
          <footer className="built">{CONFIG.footer}</footer>
        </div>
      </div>
      <div className="flash" ref={flash} aria-hidden="true" />
      <div className="spacer" style={{ height: `calc(${TOTAL}svh + 100lvh)` }} />
      <div className="ruler" ref={ruler} aria-hidden="true" />

      {CONFIG.voice && (
        <button className={`snd ${phase === 'in' ? 'show' : ''} ${muted ? 'off' : ''}`} onClick={toggleSound} aria-label={muted ? 'Turn sound on' : 'Turn sound off'}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" />
            <path className="w1" d="M15.2 9.2a4 4 0 010 5.6" />
            <path className="w2" d="M17.6 6.9a7.4 7.4 0 010 10.2" />
            <path className="x" d="M15.5 9.5l5 5M20.5 9.5l-5 5" />
          </svg>
        </button>
      )}

      <div className="gate" ref={gate}>
        <i className="gorb" aria-hidden="true" />
        <h1>{CONFIG.gate.title}</h1>
        <p className="sub">{CONFIG.voice ? CONFIG.gate.hintVoice : CONFIG.gate.hint}</p>
        <button className="begin" onClick={begin} disabled={phase !== 'ready'}>
          {phase === 'loading' ? <span className="pct">{pct}</span> : CONFIG.gate.btn}
        </button>
      </div>
    </>
  )
}
