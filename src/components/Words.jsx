// Splits copy into word spans so scenes can light words up as you scroll.
//   *emphasis*  -> italic, white          ~struck~  -> gets a line drawn through it later
export function Words({ text }) {
  const parts = text.split(/(\*[^*]+\*|~[^~]+~)/).filter(Boolean)
  const out = []
  let key = 0
  parts.forEach((p) => {
    let cls = 'w'
    let t = p
    if (p[0] === '*' && p.endsWith('*')) {
      cls = 'w em'
      t = p.slice(1, -1)
    } else if (p[0] === '~' && p.endsWith('~')) {
      cls = 'w k'
      t = p.slice(1, -1)
    }
    t = t.replace(/'/g, '\u2019')
    t.split(/\s+/)
      .filter(Boolean)
      .forEach((w) => {
        if (cls === 'w k') {
          // keep the trailing space inside the span so the strike line is continuous
          out.push(
            <span key={key++} className={cls}>
              {w}{' '}
            </span>
          )
        } else {
          out.push(
            <span key={key++} className={cls}>
              {w}
            </span>
          )
          out.push(' ')
        }
      })
  })
  return out
}
