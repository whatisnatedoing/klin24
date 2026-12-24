// Scroll is measured in "svh" (1 = one screen height). Each chapter is a long dwell (reading time while the camera
// drifts) followed by a short flight to the next chapter.
import { CHAPTERS } from './chapters.js'

export const BLOCK = 115
export const TRAVEL = 45
export const DW = 16 // camera distance from a chapter's subject plane while dwelling
export const FOV = 55
export const PANK = 1.75 // how far apart the side-by-side moments sit (in composition widths)

export const SEGS = []
let s = 0
let Z = 0
CHAPTERS.forEach((c, i) => {
  const dwell = c.h ?? c.blocks.length * BLOCK
  const last = i === CHAPTERS.length - 1
  const seg = { i, c, start: s, dwell, dwellEnd: s + dwell, Z, travel: last ? 0 : TRAVEL, len: c.len || 60 }
  seg.end = seg.dwellEnd + seg.travel
  SEGS.push(seg)
  s = seg.end
  Z -= seg.len
})
export const TOTAL = s

const sm = (t) => t * t * (3 - 2 * t)
const io3 = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const lerp = (a, b, t) => a + (b - a) * t
const clamp01 = (x) => Math.max(0, Math.min(1, x))

// camera keyframes of a chapter, spread over its dwell
function frames(seg) {
  const cams = seg.c.cams && seg.c.cams.length ? seg.c.cams : [{}]
  const n = cams.length
  return cams.map((k, j) => ({ at: k.at ?? (n === 1 ? 0.5 : (j + 0.5) / n), x: (k.x || 0) * PANK, xc: k.xc || 0, y: k.y || 0, dz: k.dz || 0, yaw: k.yaw || 0, roll: k.roll || 0, fov: k.fov || 0 }))
}
const KF = SEGS.map(frames)

function sampleKF(seg, p) {
  const kf = KF[seg.i]
  const linear = seg.c.ease === 'linear'
  let a = kf[0]
  let b = kf[0]
  let t = 0
  if (p <= kf[0].at) {
    a = b = kf[0]
  } else if (p >= kf[kf.length - 1].at) {
    a = b = kf[kf.length - 1]
  } else {
    for (let j = 0; j < kf.length - 1; j++) {
      if (p >= kf[j].at && p <= kf[j + 1].at) {
        a = kf[j]
        b = kf[j + 1]
        t = (p - a.at) / (b.at - a.at)
        break
      }
    }
    if (!linear) t = sm(t)
  }
  return {
    x: lerp(a.x, b.x, t),
    xc: lerp(a.xc, b.xc, t),
    y: lerp(a.y, b.y, t),
    z: seg.Z + DW + lerp(a.dz, b.dz, t),
    yaw: lerp(a.yaw, b.yaw, t),
    roll: lerp(a.roll, b.roll, t),
    fov: lerp(a.fov, b.fov, t),
  }
}

export function segAt(sc) {
  for (let i = SEGS.length - 1; i >= 0; i--) if (sc >= SEGS[i].start) return SEGS[i]
  return SEGS[0]
}

// camera in "fractions of the composition width" for x/y (the engine turns them into world units)
export function cameraAt(sc) {
  sc = Math.max(0, Math.min(TOTAL, sc))
  const seg = segAt(sc)
  if (sc <= seg.dwellEnd || !SEGS[seg.i + 1]) {
    const p = clamp01((sc - seg.start) / seg.dwell)
    return { ...sampleKF(seg, p), seg, p, travel: 0, flash: 0 }
  }
  const t = clamp01((sc - seg.dwellEnd) / seg.travel)
  const a = sampleKF(seg, 1)
  const nxt = SEGS[seg.i + 1]
  const b = sampleKF(nxt, 0)
  const e = io3(t)
  const bump = Math.sin(Math.PI * t)
  const side = seg.i % 2 ? -1 : 1
  return {
    x: lerp(a.x, b.x, sm(t)) + bump * 0.16 * side,
    xc: lerp(a.xc, b.xc, sm(t)),
    y: lerp(a.y, b.y, sm(t)) + bump * 0.05,
    z: lerp(a.z, b.z, e),
    yaw: lerp(a.yaw, b.yaw, sm(t)) - bump * 0.07 * side,
    roll: lerp(a.roll, b.roll, sm(t)) + bump * 0.1 * side,
    fov: lerp(a.fov, b.fov, t) + bump * 14,
    seg,
    p: 1,
    travel: t,
    flash: Math.pow(bump, 6) * 0.22,
  }
}

// which block of its chapter is showing
export function blockIndex(seg, p) {
  const n = seg.c.blocks.length
  return Math.min(n - 1, Math.floor(p * n + 1e-6))
}
