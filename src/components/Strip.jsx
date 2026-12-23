import { useEffect, useRef } from 'react'
import { Media } from './Media.jsx'
import { M } from '../data/manifest.js'

// Two lengths of 35mm film, tilted against each other. Photos on top, clips underneath.
// The scene's timeline slides them in opposite directions as you scroll.
const num = (row, i) => `${(row === 0 ? 11 : 28) + Math.floor(i / 2)}${i % 2 ? 'A' : ''}`

function Frame({ k, n }) {
  const ref = useRef(null)
  const isVid = M[k].t === 'vid'

  // clips only play while they're on screen AND their scene is active
  useEffect(() => {
    if (!isVid) return
    const v = ref.current.querySelector('video')
    if (!v) return
    const sync = () => {
      if (v._vis && v._act) {
        v.preload = 'auto'
        const p = v.play()
        if (p && p.catch) p.catch(() => {})
      } else v.pause()
    }
    const io = new IntersectionObserver(
      ([e]) => {
        v._vis = e.isIntersecting
        sync()
      },
      { rootMargin: '0px 60px' }
    )
    io.observe(v)
    v.addEventListener('sync', sync)
    return () => {
      io.disconnect()
      v.removeEventListener('sync', sync)
    }
  }, [isVid])

  return (
    <figure className="fr" ref={ref}>
      <div className="pic">
        <Media k={k} lazy />
      </div>
      <figcaption>
        <span>{n}</span>
        <i>▸</i>
      </figcaption>
    </figure>
  )
}

export function Strip({ rows }) {
  return (
    <div className="strips" aria-hidden="true">
      {rows.map((keys, r) => (
        <div className={`tilt t${r}`} key={r}>
          <div className="reel">
            <div className="holes" />
            <div className="frames">
              {[...keys, ...keys].map((k, i) => (
                <Frame key={`${k}-${i}`} k={k} n={num(r, i)} />
              ))}
            </div>
            <div className="holes" />
          </div>
        </div>
      ))}
    </div>
  )
}
