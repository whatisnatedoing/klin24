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
const pad = (n) => String(n).padStart(2, '0')
const fmt = (s) => `${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}:${pad(Math.floor((s % 1) * 24))}`

export default function App() {
  const [phase, setPhase] = useState('loading') // loading | ready | in
  const [pct, setPct] = useState(0)
  const [muted, setMuted] = useState(false)
  const gate = useRef(null)
  const tc = useRef(null)
  const prog = useRef(null)
  const lenis = useRef(null)

  // smooth scrolling + HUD, locked until the viewer taps Begin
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

    const hud = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (s) => {
        const p = s.progress
        if (tc.current) tc.current.textContent = `${fmt(p * CONFIG.runtime)} / ${fmt(CONFIG.runtime)}`
        if (prog.current) prog.current.style.transform = `scaleX(${p})`
        audio.setEnv(0.62 + 0.38 * smooth(0.62, 0.9, p))
      },
    })

    audio.init()
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh())

    return () => {
      gsap.ticker.remove(tick)
      hud.kill()
      l.destroy()
    }
  }, [])

  // preload every photo (and the first poster frames) behind the gate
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
      duration: 1.6,
      ease: 'power2.inOut',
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
      <div className="vig" aria-hidden="true" />
      <div className="bar top" aria-hidden={phase !== 'in'}>
        <span>For Klin</span>
        <span ref={tc}>00:00:00 / {fmt(CONFIG.runtime)}</span>
      </div>
      <div className="bar bot">
        <div className="prog">
          <i ref={prog} />
        </div>
        <span>{CONFIG.date}</span>
        <button className="snd" onClick={toggleSound} aria-label={muted ? 'Turn sound on' : 'Turn sound off'}>
          Sound {muted ? 'off' : 'on'}
        </button>
      </div>

      <div className="gate" ref={gate}>
        <p className="mono">{CONFIG.date}</p>
        <h1>
          This one is for you, <em>Klin.</em>
        </h1>
        <p className="sub">Turn the sound on. Find somewhere quiet. Take your time.</p>
        <button className="begin" onClick={begin} disabled={phase !== 'ready'}>
          {phase === 'ready' || phase === 'in' ? 'Begin' : `${pct}%`}
        </button>
      </div>
    </>
  )
}
