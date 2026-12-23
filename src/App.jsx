import { useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './lib/gsap.js'
import { Film } from './components/Film.jsx'
import { audio } from './lib/audio.js'
import { M, url } from './data/manifest.js'
import { CONFIG } from './data/config.js'

const smooth = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export default function App() {
  const [phase, setPhase] = useState('loading') // loading | ready | in
  const [pct, setPct] = useState(0)
  const [muted, setMuted] = useState(false)
  const gate = useRef(null)
  const lenis = useRef(null)

  // smooth scrolling, locked until she taps Open
  useEffect(() => {
    const root = document.documentElement
    root.classList.add('locked')
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const l = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9, smoothWheel: !reduce })
    lenis.current = l
    l.stop()
    l.on('scroll', ScrollTrigger.update)
    const tick = (t) => l.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    // the song swells gently toward the end
    const env = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (s) => audio.setEnv(0.66 + 0.34 * smooth(0.7, 0.93, s.progress)),
    })

    audio.init()
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh())

    return () => {
      gsap.ticker.remove(tick)
      env.kill()
      l.destroy()
    }
  }, [])

  // preload every photo (and the first frame of every clip) behind the gate
  useEffect(() => {
    const files = Object.values(M)
      .map((m) => (m.t === 'img' ? m.src : m.poster))
      .map(url)
    let done = 0
    let finished = false
    const finish = () => {
      if (finished) return
      finished = true
      setPct(100)
      setPhase('ready')
      ScrollTrigger.refresh()
    }
    files.forEach((f) => {
      const im = new Image()
      const ok = () => {
        done += 1
        setPct(Math.round((done / files.length) * 100))
        if (done >= files.length) finish()
      }
      im.onload = ok
      im.onerror = ok
      im.src = f
    })
    const t = setTimeout(finish, 9000)
    return () => clearTimeout(t)
  }, [])

  const begin = () => {
    if (phase !== 'ready') return
    audio.start() // has to run inside the tap
    // unlock inline video playback on iOS while we still have the gesture
    document.querySelectorAll('video').forEach((v) => {
      const p = v.play()
      if (p && p.then) p.then(() => v.pause()).catch(() => {})
    })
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
      <Film />
      <div className="grain" aria-hidden="true" />

      <button
        className={`snd ${phase === 'in' ? 'show' : ''} ${muted ? 'off' : ''}`}
        onClick={toggleSound}
        aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" />
          <path className="w1" d="M15.2 9.2a4 4 0 010 5.6" />
          <path className="w2" d="M17.6 6.9a7.4 7.4 0 010 10.2" />
          <path className="x" d="M15.5 9.5l5 5M20.5 9.5l-5 5" />
        </svg>
      </button>

      <div className="gate" ref={gate}>
        <i className="gorb" aria-hidden="true" />
        <h1>{CONFIG.gate.title}</h1>
        <p className="sub">{CONFIG.gate.hint}</p>
        <button className="begin" onClick={begin} disabled={phase !== 'ready'}>
          {phase === 'loading' ? <span className="pct">{pct}</span> : CONFIG.gate.btn}
        </button>
      </div>
    </>
  )
}
