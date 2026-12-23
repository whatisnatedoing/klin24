// Every line of the letter gets its own entrance. Each block owns a paused GSAP timeline (length 1)
// that scroll drives directly: in over the first ~30%, held, then out over the last ~20%.
import { gsap } from '../lib/gsap.js'
import { SEGS, TRAVEL } from './timeline.js'

const rnd = (a, b) => a + Math.random() * (b - a)

// "*word*" marks an emphasised word; punctuation that touches a word stays glued to it
function tokens(t) {
  const segs = []
  const re = /\*([^*]+)\*/g
  let last = 0
  let m
  while ((m = re.exec(t))) {
    if (m.index > last) segs.push({ s: t.slice(last, m.index), em: false })
    segs.push({ s: m[1], em: true })
    last = re.lastIndex
  }
  if (last < t.length) segs.push({ s: t.slice(last), em: false })
  const words = []
  let sp = false
  segs.forEach((sg) => {
    if (/^\s/.test(sg.s)) sp = true
    sg.s.split(/(\s+)/).forEach((pt) => {
      if (!pt) return
      if (/^\s+$/.test(pt)) {
        sp = true
        return
      }
      if (sp || !words.length) words.push([])
      words[words.length - 1].push({ w: pt, em: sg.em })
      sp = false
    })
  })
  return words
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

function html(t, chars) {
  return tokens(t)
    .map((w) => {
      const inner = w
        .map((p) => {
          const cls = p.em ? ' em' : ''
          if (!chars) return `<span class="wi${cls}">${esc(p.w)}</span>`
          return [...p.w].map((ch) => `<span class="c${cls}">${esc(ch)}</span>`).join('')
        })
        .join('')
      return `<span class="w">${inner}</span>`
    })
    .join(' ')
}

const STYLES = {
  rise: (tl, T) => tl.fromTo(T.p, { y: 46, opacity: 0, filter: 'blur(14px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.26, ease: 'power3.out' }, 0.02),
  mask: (tl, T) => tl.fromTo(T.wi, { yPercent: 120, rotate: 5 }, { yPercent: 0, rotate: 0, duration: 0.22, ease: 'power3.out', stagger: { amount: 0.14 } }, 0.02),
  words: (tl, T) =>
    tl.fromTo(T.wi, { scale: 2.5, opacity: 0, filter: 'blur(16px)', y: 24 }, { scale: 1, opacity: 1, filter: 'blur(0px)', y: 0, duration: 0.2, ease: 'power3.out', stagger: { amount: 0.16 } }, 0.02),
  chars: (tl, T) =>
    tl.fromTo(T.c, { rotateX: -100, y: 60, opacity: 0, transformOrigin: '50% 100%' }, { rotateX: 0, y: 0, opacity: 1, duration: 0.16, ease: 'back.out(1.6)', stagger: { amount: 0.17 } }, 0.02),
  scatter: (tl, T) =>
    tl.fromTo(
      T.c,
      { x: () => rnd(-240, 240), y: () => rnd(-180, 180), rotate: () => rnd(-100, 100), opacity: 0, scale: 0.3 },
      { x: 0, y: 0, rotate: 0, opacity: 1, scale: 1, duration: 0.24, ease: 'power3.out', stagger: { amount: 0.08, from: 'random' } },
      0
    ),
  type: (tl, T) => {
    tl.fromTo(T.c, { opacity: 0 }, { opacity: 1, duration: 0.001, ease: 'none', stagger: { amount: 0.3 } }, 0.02)
    if (T.caret) {
      tl.set(T.caret, { opacity: 1 }, 0.02)
      tl.set(T.caret, { opacity: 0 }, 0.4)
    }
  },
  focus: (tl, T) => tl.fromTo(T.wi, { opacity: 0.12 }, { opacity: 1, duration: 0.06, ease: 'none', stagger: { amount: 0.42 } }, 0.1).fromTo(T.p, { y: 24, filter: 'blur(8px)' }, { y: 0, filter: 'blur(0px)', duration: 0.14, ease: 'power2.out' }, 0),
  slide: (tl, T) =>
    tl.fromTo(T.wi, { x: (i) => (i % 2 ? 150 : -150), opacity: 0, filter: 'blur(10px)' }, { x: 0, opacity: 1, filter: 'blur(0px)', duration: 0.2, ease: 'power3.out', stagger: { amount: 0.14 } }, 0.02),
  zoom: (tl, T) => tl.fromTo(T.p, { scale: 0.5, opacity: 0, filter: 'blur(18px)' }, { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.3, ease: 'power3.out' }, 0),
  spaced: (tl, T) => tl.fromTo(T.p, { letterSpacing: '0.45em', opacity: 0 }, { letterSpacing: '0em', opacity: 1, duration: 0.32, ease: 'power2.out' }, 0),
}

export function createText(layer, linkEl) {
  const items = []
  SEGS.forEach((seg) => {
    const B = seg.c.blocks.length
    const per = seg.dwell / B
    seg.c.blocks.forEach((b, j) => {
      let el
      let r0 = seg.start + j * per
      let r1 = r0 + per
      if (j === B - 1) r1 += seg.travel * 0.55
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
      if (b.link) {
        el = linkEl
        r1 = r0 + seg.dwell * 0.5
        tl.fromTo(el, { opacity: 0, y: 50, scale: 0.96, filter: 'blur(10px)' }, { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.3, ease: 'power3.out' }, 0.02)
        tl.to({}, { duration: 0.7 }, 0.3)
        items.push({ el, tl, r0, r1, link: true, u: -1 })
        return
      }
      el = document.createElement('div')
      const style = b.style || 'rise'
      const n = (b.t || '').length
      let lvl = n < 26 ? 1 : n < 62 ? 2 : n < 105 ? 3 : 4
      if (b.sz === 'l' && n < 90) lvl = Math.max(1, lvl - 1)
      if (b.sz === 'xl' && n < 60) lvl = 0
      el.className = `blk pos-${b.pos || 'b'} s${lvl} ${b.cls || ''} ${b.intro ? 'intro' : ''} st-${style}`
      const charsMode = style === 'chars' || style === 'scatter' || style === 'type'
      const p = document.createElement('p')
      if (b.hero) p.className = 'hero'
      p.innerHTML = b.html ? b.html : html(b.t, charsMode) + (style === 'type' ? '<span class="caret"></span>' : '')
      el.appendChild(p)
      layer.appendChild(el)
      const T = { p, wi: p.querySelectorAll('.wi'), c: p.querySelectorAll('.c'), caret: p.querySelector('.caret') }
      if (b.hero) {
        // the first line writes itself with CSS once she taps Open; scroll only takes it away
        tl.to({}, { duration: 0.8 }, 0)
      } else {
        tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0)
        STYLES[style](tl, T)
        tl.to({}, { duration: 0.8 - tl.duration() > 0 ? 0.8 - tl.duration() : 0.001 }, tl.duration())
      }
      // everything leaves differently-ish: most fade up and blur, the zoom flies past her
      if (style === 'zoom') tl.to(el, { scale: 3.4, opacity: 0, filter: 'blur(14px)', duration: 0.2, ease: 'power2.in' }, 0.8)
      else tl.to(el, { opacity: 0, y: -26, filter: 'blur(10px)', duration: 0.2, ease: 'power2.in' }, 0.8)
      items.push({ el, tl, r0, r1, u: -1 })
    })
  })

  return {
    update(sc) {
      for (const it of items) {
        let u = (sc - it.r0) / (it.r1 - it.r0)
        u = u < 0 ? 0 : u > 1 ? 1 : u
        const on = it.link ? u > 0 : u > 0 && u < 1
        const heroOn = it.el.classList.contains('intro') && u < 1
        const show = on || heroOn
        if (show !== it.show) {
          it.show = show
          it.el.style.visibility = show ? 'visible' : 'hidden'
        }
        if (!show && it.u === u) continue
        if (Math.abs(it.u - u) > 1e-5) {
          it.u = u
          it.tl.progress(u)
        }
        if (it.link) it.el.classList.toggle('live', u > 0.3)
      }
    },
  }
}
