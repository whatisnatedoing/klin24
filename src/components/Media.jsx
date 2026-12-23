import { M, url } from '../data/manifest.js'

// A photo or a clip exactly as it is. No filters, no grading.
export function Media({ k, lazy = false }) {
  const m = M[k]
  const pos = { objectPosition: m.pos }
  return (
    <div className="m">
      {m.t === 'img' ? (
        <img src={url(m.src)} alt="" decoding="async" draggable="false" style={pos} />
      ) : (
        <video
          src={url(m.src)}
          poster={url(m.poster)}
          muted
          loop
          playsInline
          preload="none"
          disablePictureInPicture
          data-lazy={lazy ? '' : undefined}
          style={pos}
        />
      )}
    </div>
  )
}
