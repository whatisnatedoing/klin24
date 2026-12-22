import { forwardRef } from 'react'
import { M, url } from '../data/manifest.js'

// One piece of media + the CSS variables that grade it.
//   --duo 1 -> midnight/ice duotone     --g 1 -> greyscale     --b -> brightness
// Scenes tween these variables as you scroll, so blue can "flood" into colour.
export const Graded = forwardRef(function Graded({ k, duo = 0, g = 0, b = 1, className = '', style }, ref) {
  const m = M[k]
  return (
    <div ref={ref} className={`gr ${className}`} data-k={k} style={{ '--duo': duo, '--g': g, '--b': b, ...style }}>
      {m.t === 'img' ? (
        <img className="m" src={url(m.src)} alt="" draggable={false} decoding="async" style={{ objectPosition: m.pos }} />
      ) : (
        <video
          className="m"
          data-vid
          src={url(m.src)}
          poster={url(m.poster)}
          muted
          loop
          playsInline
          preload="metadata"
          style={{ objectPosition: m.pos }}
        />
      )}
      <i className="sh" />
    </div>
  )
})
