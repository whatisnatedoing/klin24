import { useLayoutEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap.js'
import { Media } from './Media.jsx'
import { Glow } from './Art.jsx'
import { M, fit, cutUrl } from '../data/manifest.js'
import { CONFIG } from '../data/config.js'
import { audio } from '../lib/audio.js'

// A scene is a tall empty "spacer" section. Its stage is pinned to the screen (position: fixed) and
// everything inside it is scrubbed by how far through the spacer you have scrolled (0 -> 1).
// Stages dissolve through black into each other, so the page plays like one continuous film.
const P0 = 0.07
const P1 = 0.07
const FADE = 0.045

const em = (t) =>
  t.split(/(\*[^*]+\*)/g).map((s, i) => (s.startsWith('*') ? <em key={i}>{s.slice(1, -1)}</em> : s))
const words = (b) => (b.t ? b.t.split(/\s+/).length : 12)

function Layer({ L, j }) {
  const kind = L.kind || 'full'
  const style = { ...(L.vars || {}) }
  if (kind === 'cut') {
    const f = fit(L.k, L.h ?? 72, L.cx ?? 50, L.bt ?? 0, L.dx ?? 0)
    return (
      <div className="lay cut" data-l={j} data-kind="cut" style={style}>
        <div className="m">
          <img
            className={L.intro ? 'intro' : ''}
            src={cutUrl(L.k)}
            alt=""
            decoding="async"
            draggable="false"
            style={{ ...f, ...(L.clip ? { clipPath: L.clip } : null) }}
          />
        </div>
      </div>
    )
  }
  return (
    <div className={`lay ${kind}`} data-l={j} data-kind={kind} style={style}>
      <Media k={L.k} />
    </div>
  )
}

export function Scene({
  id,
  h,
  side = 'r',
  glow = 'blue',
  bg,
  layers = [],
  blocks = [],
  wide = false,
  voice = false,
  first = false,
  last = false,
  children,
  build,
}) {
  const sec = useRef(null)
  const stage = useRef(null)
  const height = h ?? Math.round(110 + blocks.reduce((a, b) => a + 52 + words(b) * 3.2, 0))
  const full = layers.map((L, j) => [L, j]).filter(([L]) => (L.kind || 'full') === 'full')
  const rest = layers.map((L, j) => [L, j]).filter(([L]) => (L.kind || 'full') !== 'full')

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

      if (first) gsap.set(st, { autoAlpha: 1 })
      else tl.fromTo(st, { autoAlpha: 0 }, { autoAlpha: 1, duration: FADE }, 0)
      if (!last) tl.to(st, { autoAlpha: 0, duration: FADE }, 1 - FADE)

      const weights = blocks.map((b) => (b.w ?? words(b)) + 7)
      const total = weights.reduce((a, b) => a + b, 0) || 1
      let cur = P0
      const R = blocks.map((_, i) => {
        const len = ((1 - P0 - P1) * weights[i]) / total
        const r = [cur, cur + len]
        cur += len
        return r
      })

      // light: the glows drift slowly the whole way through
      q('.orb').forEach((o, i) => {
        const d = i % 2 ? -1 : 1
        tl.fromTo(o, { xPercent: -9 * d, yPercent: 7 }, { xPercent: 9 * d, yPercent: -7, duration: 1 }, 0)
      })

      // giant type: letters rise into place, then drift a little against the scroll
      q('.giant').forEach((g) => {
        const sp = parseFloat(g.dataset.giant || '1')
        const fr = g.dataset.from === '' ? null : +g.dataset.from
        const chs = g.querySelectorAll('.ch')
        const t0 = fr === null ? 0.012 : Math.max(0, R[fr][0] - 0.03)
        if (fr !== null) tl.fromTo(g, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.02 }, t0)
        if (!(first && fr === null)) {
          tl.fromTo(chs, { yPercent: 112 }, { yPercent: 0, duration: 0.06, ease: 'power3.out', stagger: { amount: 0.05 } }, t0 + 0.012)
        }
        if (sp) tl.fromTo(g.querySelector('.gi'), { yPercent: 3 * sp, scale: 1 }, { yPercent: -5 * sp, scale: 1 + 0.07 * sp, duration: 1 }, 0)
      })

      // pictures: dissolve in and out around the blocks that use them
      layers.forEach((L, j) => {
        const el = q(`[data-l="${j}"]`)[0]
        if (!el) return
        const kind = L.kind || 'full'
        const uses = blocks.map((b, i) => (b.m === j ? i : -1)).filter((i) => i >= 0)
        if (!uses.length) return
        const s = R[uses[0]][0]
        const e = R[uses[uses.length - 1]][1]
        const isFirst = uses[0] === 0
        const isLast = uses[uses.length - 1] === blocks.length - 1
        const fi = 0.045
        const a = isFirst ? 0 : s - fi
        const b = isLast ? 1 : Math.min(1, e + fi)
        if (L.rot) gsap.set(el, { rotation: L.rot })
        if (isFirst) gsap.set(el, { autoAlpha: 1 })
        else if (kind === 'full') tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: fi }, s - fi)
        else tl.fromTo(el, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: fi * 1.4, ease: 'power2.out' }, s - fi * 0.8)
        if (!isLast) tl.to(el, { autoAlpha: 0, ...(kind === 'full' ? null : { y: -30 }), duration: fi }, e)
        const m = el.querySelector('.m')
        const isCut = kind === 'cut'
        tl.fromTo(
          m,
          { scale: L.from ?? (isCut ? 1 : 1.02), xPercent: L.dx2 ? -L.dx2 : 0, transformOrigin: isCut ? '50% 100%' : '50% 50%' },
          { scale: L.to ?? (isCut ? 1.07 : 1.09), xPercent: L.dx2 ?? 0, duration: b - a },
          a
        )
        if (L.clip && kind !== 'cut') {
          tl.fromTo(el, { clipPath: L.clip[0] }, { clipPath: L.clip[1], duration: L.clipDur ?? 0.14, ease: 'power2.inOut' }, L.clipAt ?? s)
        }
      })

      // text
      blocks.forEach((b, i) => {
        const [s, e] = R[i]
        const el = q(`[data-b="${i}"]`)[0]
        const f = Math.min(0.03, (e - s) * 0.22)
        if (b.intro) gsap.set(el, { autoAlpha: 1 })
        else tl.fromTo(el, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: f }, s)
        if (i < blocks.length - 1) tl.to(el, { autoAlpha: 0, y: -12, duration: f }, e - f)
      })

      ScrollTrigger.create({
        trigger: sec.current,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => {
          st.querySelectorAll('video').forEach((v) => {
            if (v.hasAttribute('data-lazy')) {
              v._act = self.isActive
              v.dispatchEvent(new Event('sync'))
              return
            }
            if (self.isActive) {
              v.preload = 'auto'
              const p = v.play()
              if (p && p.catch) p.catch(() => {})
            } else v.pause()
          })
        },
      })

      if (voice && CONFIG.voice) {
        ScrollTrigger.create({
          trigger: sec.current,
          start: 'top 45%',
          end: 'bottom 55%',
          onEnter: () => audio.playVoice(),
          onLeave: () => audio.stopVoice(),
          onEnterBack: () => audio.playVoice(),
          onLeaveBack: () => audio.stopVoice(),
        })
      }

      if (build) build(tl, { q, R, st, sec: sec.current })
      tl.to({}, { duration: 0 }, 1)
    }, sec)

    return () => ctx.revert()
  }, [])

  const cls = ['scene', side === 'l' ? 'left' : '', wide ? 'wide' : '', first ? 'first' : ''].filter(Boolean).join(' ')

  return (
    <section ref={sec} id={id} className={cls} style={{ height: `${height}svh` }}>
      <div ref={stage} className={`stage ${last ? 'live' : ''}`} style={bg ? { background: bg } : undefined}>
        <Glow p={glow} />
        {full.length > 0 && (
          <div className="media">
            {full.map(([L, j]) => (
              <Layer L={L} j={j} key={j} />
            ))}
          </div>
        )}
        <div className="art">{children}</div>
        {rest.length > 0 && (
          <div className="cuts">
            {rest.map(([L, j]) => (
              <Layer L={L} j={j} key={j} />
            ))}
          </div>
        )}
        <i className="veil" />
        <div className="txt">
          {blocks.map((b, i) => (
            <div className={`blk ${b.cls || ''} ${b.intro ? 'intro' : ''}`} data-b={i} key={i}>
              {b.node ?? <p className={words(b) > 15 ? 'long' : ''}>{em(b.t)}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
