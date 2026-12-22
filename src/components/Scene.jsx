import { useLayoutEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap.js'
import { Graded } from './Graded.jsx'
import { Words } from './Words.jsx'

// A scene is a tall empty "spacer" section. Its stage is pinned to the screen (position: fixed) and
// every animation inside it is scrubbed by how far through the spacer you have scrolled (0 -> 1).
// Stages fade through black into each other, so the whole page plays like one continuous film.
const P0 = 0.07 // empty lead-in
const P1 = 0.07 // empty tail
const FADE = 0.045

export function Scene({
  id,
  h = 400,
  side = 'r',
  tone = '',
  align = '',
  layers = [],
  blocks = [],
  first = false,
  last = false,
  children,
  build,
}) {
  const sec = useRef(null)
  const stage = useRef(null)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const st = stage.current
      const q = gsap.utils.selector(st)
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: sec.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.35,
          invalidateOnRefresh: true,
        },
      })

      // --- stage in / out
      if (first) gsap.set(st, { autoAlpha: 1 })
      else tl.fromTo(st, { autoAlpha: 0 }, { autoAlpha: 1, duration: FADE }, 0)
      if (!last) tl.to(st, { autoAlpha: 0, duration: FADE }, 1 - FADE)

      // --- split the timeline between text blocks, weighted by how much there is to read
      const weights = blocks.map((b) => (b.w ?? (b.t ? b.t.split(/\s+/).length : 10)) + 6)
      const total = weights.reduce((a, b) => a + b, 0) || 1
      let cur = P0
      const R = blocks.map((_, i) => {
        const len = ((1 - P0 - P1) * weights[i]) / total
        const r = [cur, cur + len]
        cur += len
        return r
      })

      // --- media layers: dissolve in/out around the blocks that use them, with a slow dolly
      layers.forEach((L, j) => {
        const el = q(`[data-l="${j}"]`)[0]
        if (!el) return
        const uses = blocks.map((b, i) => (b.m === j ? i : -1)).filter((i) => i >= 0)
        if (!uses.length) return
        const s = R[uses[0]][0]
        const e = R[uses[uses.length - 1]][1]
        const isFirst = uses[0] === 0
        const isLast = uses[uses.length - 1] === blocks.length - 1
        const fi = 0.04
        const a = isFirst ? 0 : s - fi
        const b = isLast ? 1 : Math.min(1, e + fi)

        if (L.reveal) {
          tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.001 }, Math.max(0, s - fi))
          tl.fromTo(
            el,
            { clipPath: `circle(0% at ${L.reveal})` },
            { clipPath: `circle(150% at ${L.reveal})`, duration: 0.08, ease: 'power2.in' },
            s
          )
        } else if (!isFirst) {
          tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: fi }, s - fi)
        }
        if (!isLast) tl.to(el, { autoAlpha: 0, duration: fi }, e)

        const m = el.querySelector('.m')
        tl.fromTo(
          m,
          { scale: L.from ?? 1.04, xPercent: L.dx ? -L.dx : 0 },
          { scale: L.to ?? 1.15, xPercent: L.dx ?? 0, duration: b - a },
          a
        )
      })

      // --- text blocks
      blocks.forEach((b, i) => {
        const [s, e] = R[i]
        const len = e - s
        const el = q(`[data-b="${i}"]`)[0]
        const f = Math.min(0.03, len * 0.2)
        tl.fromTo(el, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: f }, s)

        const words = el.querySelectorAll('.w')
        if (words.length) {
          const span = len * 0.58
          tl.fromTo(
            words,
            { opacity: 0.14 },
            { opacity: 1, duration: span * 0.3, stagger: { amount: span * 0.7 } },
            s + 0.004
          )
        }
        const rev = el.querySelectorAll('[data-r]')
        if (rev.length) {
          tl.fromTo(
            rev,
            { opacity: 0, yPercent: 35 },
            { opacity: 1, yPercent: 0, duration: len * 0.14, stagger: len * 0.1 },
            s + len * 0.04
          )
        }
        if (i < blocks.length - 1) tl.to(el, { autoAlpha: 0, y: -12, duration: f }, e - f)

        if (b.grade) {
          const lay = q(`[data-l="${b.m}"] .gr`)[0]
          if (lay) tl.to(lay, { ...b.grade, duration: 0.07 }, s)
        }
      })

      // --- pause hidden videos, wake the ones near the viewport
      ScrollTrigger.create({
        trigger: sec.current,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => {
          st.querySelectorAll('video').forEach((v) => {
            if (self.isActive) {
              v.preload = 'auto'
              const p = v.play()
              if (p && p.catch) p.catch(() => {})
            } else v.pause()
          })
        },
      })

      if (build) build(tl, { q, R, st, sec: sec.current })

      tl.to({}, { duration: 0 }, 1) // pin the timeline length to exactly 1
    }, sec)

    return () => ctx.revert()
  }, [])

  const cls = ['scene', side === 'l' ? 'left' : '', tone, align].filter(Boolean).join(' ')

  return (
    <section ref={sec} id={id} className={cls} style={{ height: `${h}svh` }}>
      <div ref={stage} className={`stage ${last ? 'live' : ''}`}>
        {layers.length > 0 && (
          <div className="media">
            {layers.map((L, j) => (
              <div className="lay" data-l={j} key={j}>
                <Graded k={L.k} duo={L.duo ?? 0} g={L.g ?? 0} b={L.b ?? 1} />
              </div>
            ))}
            <i className="veil" />
          </div>
        )}
        {children}
        <div className="txt">
          {blocks.map((b, i) => (
            <div className={`blk ${b.cls || ''}`} data-b={i} key={i}>
              {b.node ?? (
                <p>
                  <Words text={b.t} />
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
