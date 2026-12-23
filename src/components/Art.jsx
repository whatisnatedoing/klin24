// Pieces of set dressing that live behind her: giant type and glowing light.
export const GLOWS = {
  blue: [['#2a56ff', 50, 82, 150], ['#00b4ff', 92, 8, 90], ['#6b3dff', 4, 38, 100]],
  warm: [['#ff7a2f', 84, 70, 120], ['#2a56ff', 10, 22, 140], ['#ff3d7a', 70, 6, 80]],
  wine: [['#b3123f', 20, 70, 120], ['#2a56ff', 92, 24, 120], ['#ff6a3d', 60, 98, 90]],
  violet: [['#7b4dff', 50, 70, 130], ['#2a56ff', 8, 20, 120], ['#ff5fa8', 94, 40, 80]],
  cyan: [['#00c8ff', 80, 30, 110], ['#2a56ff', 20, 78, 140], ['#7b5cff', 8, 10, 80]],
  halo: [['#2a56ff', 50, 52, 190], ['#4f8bff', 50, 50, 100]],
  halo2: [['#2a56ff', 50, 52, 190], ['#6f97ff', 50, 46, 80], ['#bcd2ff', 50, 44, 34]],
  gold: [['#ffb347', 50, 50, 120], ['#ffd98a', 50, 50, 56], ['#2a56ff', 50, 100, 170]],
  deep: [['#1c3fd6', 50, 20, 150], ['#2a56ff', 50, 100, 130], ['#5a2bff', 100, 60, 80]],
}

export function Glow({ p = 'blue' }) {
  const o = GLOWS[p] || GLOWS.blue
  return (
    <div className="glow" aria-hidden="true">
      {o.map(([c, x, y, s], i) => (
        <i className="orb" key={i} style={{ '--c': c, '--x': `${x}%`, '--y': `${y}%`, '--sz': s }} />
      ))}
    </div>
  )
}

// lines: ['KL','IN'] or [['MY', 3], ['FAVORITE', 1]] (second value scales that line)
export function Giant({ lines, fs = 40, y = 10, r = 0, out = false, from, speed = 1, intro = false, cls = '' }) {
  let n = 0
  return (
    <div
      className={`giant ${out ? 'out' : ''} ${intro ? 'intro' : ''} ${cls}`}
      data-giant={speed}
      data-from={from ?? ''}
      style={{ '--fs': fs, '--y': y, '--r': `${r}deg` }}
    >
      <div className="gi">
        {lines.map((ln, i) => {
          const [t, m = 1] = Array.isArray(ln) ? ln : [ln]
          return (
            <div className="ln" key={i} style={{ fontSize: `${m}em` }}>
              {[...t].map((c, j) => (
                <span className="ch" key={j} style={{ '--i': n++ }}>
                  {c === ' ' ? '\u00a0' : c}
                </span>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}
