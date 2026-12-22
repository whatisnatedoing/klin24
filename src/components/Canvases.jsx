import { useEffect, useRef } from 'react'
import { ScrollTrigger } from '../lib/gsap.js'

// Runs `draw` only while the scene's scroll range is on screen.
function useActiveLoop(sceneId, setup) {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current
    const x = c.getContext('2d')
    let w = 0
    let h = 0
    let dpr = 1
    let raf = 0
    let active = false
    const t0 = performance.now()
    const fit = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      c.width = Math.round(w * dpr)
      c.height = Math.round(h * dpr)
    }
    fit()
    window.addEventListener('resize', fit)
    const draw = setup(x, () => ({ w, h, dpr }))
    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      if (!active) return
      x.setTransform(dpr, 0, 0, dpr, 0, 0)
      x.clearRect(0, 0, w, h)
      draw((now - t0) / 1000)
    }
    raf = requestAnimationFrame(loop)
    const sec = document.getElementById(sceneId)
    const trig = ScrollTrigger.create({
      trigger: sec,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (s) => (active = s.isActive),
    })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', fit)
      trig.kill()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return ref
}

// A slow wireframe world. Orthographic projection, front hemisphere bright, back faint.
export function Globe({ scene }) {
  const ref = useActiveLoop(scene, (x, size) => {
    const tilt = -0.4
    const project = (lat, lon, rot, cx, cy, R) => {
      const X = Math.cos(lat) * Math.sin(lon + rot)
      const Y = Math.sin(lat)
      const Z = Math.cos(lat) * Math.cos(lon + rot)
      const Y2 = Y * Math.cos(tilt) - Z * Math.sin(tilt)
      const Z2 = Y * Math.sin(tilt) + Z * Math.cos(tilt)
      return [cx + X * R, cy - Y2 * R, Z2]
    }
    return (t) => {
      const { w, h } = size()
      const cx = w / 2
      const cy = h * 0.47
      const R = Math.min(h * 0.2, w * 0.45)
      const rot = t * 0.16

      const halo = x.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.9)
      halo.addColorStop(0, 'rgba(70,120,255,0.28)')
      halo.addColorStop(0.5, 'rgba(44,91,255,0.08)')
      halo.addColorStop(1, 'rgba(44,91,255,0)')
      x.fillStyle = halo
      x.beginPath()
      x.arc(cx, cy, R * 1.9, 0, Math.PI * 2)
      x.fill()

      const lines = []
      for (let la = -60; la <= 60; la += 30) {
        const pts = []
        for (let lo = 0; lo <= 360; lo += 6) pts.push([(la * Math.PI) / 180, (lo * Math.PI) / 180])
        lines.push(pts)
      }
      for (let lo = 0; lo < 360; lo += 20) {
        const pts = []
        for (let la = -90; la <= 90; la += 6) pts.push([(la * Math.PI) / 180, (lo * Math.PI) / 180])
        lines.push(pts)
      }
      x.lineWidth = 1
      lines.forEach((pts) => {
        let prev = null
        pts.forEach(([la, lo]) => {
          const p = project(la, lo, rot, cx, cy, R)
          if (prev) {
            const front = (p[2] + prev[2]) / 2 > 0
            x.strokeStyle = front ? 'rgba(150,185,255,0.62)' : 'rgba(110,150,255,0.10)'
            x.beginPath()
            x.moveTo(prev[0], prev[1])
            x.lineTo(p[0], p[1])
            x.stroke()
          }
          prev = p
        })
      })

      // an orbit and one small bright moving point
      const orbit = (angle) => {
        const a = angle
        const r = R * 1.34
        const X = Math.cos(a) * r
        const Z = Math.sin(a) * r
        const tiltO = 0.9
        const Y = Z * Math.sin(tiltO)
        const Zo = Z * Math.cos(tiltO)
        return [cx + X, cy - Y * 0.5, Zo]
      }
      x.strokeStyle = 'rgba(150,185,255,0.22)'
      x.beginPath()
      for (let i = 0; i <= 120; i++) {
        const p = orbit((i / 120) * Math.PI * 2)
        if (i === 0) x.moveTo(p[0], p[1])
        else x.lineTo(p[0], p[1])
      }
      x.stroke()
      const d = orbit(t * 0.45)
      const g = x.createRadialGradient(d[0], d[1], 0, d[0], d[1], 14)
      g.addColorStop(0, 'rgba(230,240,255,0.95)')
      g.addColorStop(1, 'rgba(108,148,255,0)')
      x.fillStyle = g
      x.beginPath()
      x.arc(d[0], d[1], 14, 0, Math.PI * 2)
      x.fill()
    }
  })
  return <canvas ref={ref} className="globe" aria-hidden="true" style={{ width: '100%', height: '100%' }} />
}

// Soft drifting lights. Blue with a little gold, like city lights through glass.
export function Bokeh({ scene, count = 34 }) {
  const ref = useActiveLoop(scene, (x, size) => {
    const P = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 10 + Math.random() * 46,
      s: 0.012 + Math.random() * 0.03,
      p: Math.random() * 6.28,
      warm: Math.random() < 0.34,
      a: 0.05 + Math.random() * 0.13,
    }))
    return (t) => {
      const { w, h } = size()
      P.forEach((o) => {
        const px = (o.x + Math.sin(t * 0.07 + o.p) * 0.03) * w
        const py = (((o.y - t * o.s) % 1) + 1) % 1 * h
        const rr = o.r * (w < 600 ? 0.8 : 1.3)
        const tw = 0.7 + 0.3 * Math.sin(t * 0.8 + o.p)
        const c = o.warm ? '255,206,130' : '108,148,255'
        const g = x.createRadialGradient(px, py, 0, px, py, rr)
        g.addColorStop(0, `rgba(${c},${o.a * tw})`)
        g.addColorStop(0.7, `rgba(${c},${o.a * 0.5 * tw})`)
        g.addColorStop(1, `rgba(${c},0)`)
        x.fillStyle = g
        x.beginPath()
        x.arc(px, py, rr, 0, Math.PI * 2)
        x.fill()
      })
    }
  })
  return <canvas ref={ref} className="bokeh" aria-hidden="true" style={{ width: '100%', height: '100%' }} />
}
