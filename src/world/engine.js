import * as THREE from 'three'
import { CHAPTERS } from './chapters.js'
import { SEGS, DW, FOV, PANK, cameraAt, blockIndex } from './timeline.js'
import { CUT, photoUrl, cutUrl, videoUrl, posterUrl } from '../data/manifest.js'

const BG = 0x1233b4
const view = { aspect: 1, w: 1, h: 1 }
const visH = (d) => 2 * d * Math.tan((FOV * Math.PI) / 360)
const compW = (d) => visH(d) * Math.min(view.aspect, 0.62)
// distance between side-by-side moments: a bit more than one screen on any device
const panBase = (d) => (view.aspect < 0.62 ? compW(d) * PANK : visH(d) * view.aspect * 1.4)
const sm = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))

/* ---------------- textures ---------------- */
const loader = new THREE.TextureLoader()
const texCache = new Map()

function loadTex(url, ch) {
  let e = texCache.get(url)
  if (!e) {
    e = { refs: new Set(), tex: null, promise: null }
    texCache.set(url, e)
    e.promise = new Promise((res) => {
      loader.load(
        url,
        (t) => {
          t.colorSpace = THREE.SRGBColorSpace
          t.anisotropy = 2
          e.tex = t
          try { renderer && renderer.initTexture(t) } catch { /* later */ }
          res(t)
        },
        undefined,
        () => res(null)
      )
    })
  }
  e.refs.add(ch)
  return e.promise
}
function releaseTex(ch) {
  for (const [url, e] of texCache) {
    e.refs.delete(ch)
    if (!e.refs.size) {
      if (e.tex) e.tex.dispose()
      texCache.delete(url)
    }
  }
}

const canvasTex = (c, srgb = true) => {
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

const gen = {}
function radialTex() {
  if (gen.radial) return gen.radial
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const x = c.getContext('2d')
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.25, 'rgba(255,255,255,.55)')
  g.addColorStop(0.55, 'rgba(255,255,255,.16)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  x.fillStyle = g
  x.fillRect(0, 0, 256, 256)
  return (gen.radial = canvasTex(c))
}
function glassTex() {
  if (gen.glass) return gen.glass
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const x = c.getContext('2d')
  // body: nearly clear in the middle, milky towards the lower edge
  let g = x.createRadialGradient(210, 190, 20, 256, 256, 250)
  g.addColorStop(0, 'rgba(255,255,255,.30)')
  g.addColorStop(0.55, 'rgba(235,244,255,.16)')
  g.addColorStop(0.9, 'rgba(210,228,255,.34)')
  g.addColorStop(1, 'rgba(210,228,255,0)')
  x.fillStyle = g
  x.fillRect(0, 0, 512, 512)
  // thin bright rim, brighter upper-left
  g = x.createLinearGradient(60, 60, 450, 450)
  g.addColorStop(0, 'rgba(255,255,255,.85)')
  g.addColorStop(0.5, 'rgba(255,255,255,.12)')
  g.addColorStop(1, 'rgba(255,255,255,.4)')
  x.strokeStyle = g
  x.lineWidth = 5
  x.beginPath()
  x.arc(256, 256, 244, 0, Math.PI * 2)
  x.stroke()
  return (gen.glass = canvasTex(c))
}
function gemTex() {
  if (gen.gem) return gen.gem
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const x = c.getContext('2d')
  const g = x.createRadialGradient(100, 92, 6, 128, 128, 122)
  g.addColorStop(0, 'rgba(255,255,255,.95)')
  g.addColorStop(0.18, 'rgba(190,225,255,.95)')
  g.addColorStop(0.6, 'rgba(255,255,255,.78)')
  g.addColorStop(0.93, 'rgba(255,255,255,.6)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  x.fillStyle = g
  x.beginPath()
  x.arc(128, 128, 126, 0, Math.PI * 2)
  x.fill()
  return (gen.gem = canvasTex(c))
}
function ringTex() {
  if (gen.ring) return gen.ring
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const x = c.getContext('2d')
  const g = x.createRadialGradient(256, 256, 150, 256, 256, 256)
  g.addColorStop(0, 'rgba(255,255,255,0)')
  g.addColorStop(0.62, 'rgba(255,255,255,.0)')
  g.addColorStop(0.76, 'rgba(180,210,255,.9)')
  g.addColorStop(0.8, 'rgba(255,255,255,1)')
  g.addColorStop(0.86, 'rgba(120,170,255,.45)')
  g.addColorStop(1, 'rgba(60,110,255,0)')
  x.fillStyle = g
  x.fillRect(0, 0, 512, 512)
  return (gen.ring = canvasTex(c))
}
function rrect(x, a, b, w, h, r) {
  x.beginPath()
  x.moveTo(a + r, b)
  x.arcTo(a + w, b, a + w, b + h, r)
  x.arcTo(a + w, b + h, a, b + h, r)
  x.arcTo(a, b + h, a, b, r)
  x.arcTo(a, b, a + w, b, r)
  x.closePath()
}
function roundedAlpha(aspect, r) {
  const key = `a${aspect.toFixed(3)}_${r}`
  if (gen[key]) return gen[key]
  const w = 256
  const h = Math.round(256 / aspect)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const x = c.getContext('2d')
  x.fillStyle = '#000'
  x.fillRect(0, 0, w, h)
  x.fillStyle = '#fff'
  rrect(x, 0, 0, w, h, Math.min(r * w, h / 2, w / 2))
  x.fill()
  return (gen[key] = canvasTex(c, false))
}
function frameGlow(aspect, r) {
  const key = `g${aspect.toFixed(3)}_${r}`
  if (gen[key]) return gen[key]
  const w = 256
  const h = Math.round(256 / aspect)
  const pad = 70
  const c = document.createElement('canvas')
  c.width = w + pad * 2
  c.height = h + pad * 2
  const x = c.getContext('2d')
  x.shadowColor = 'rgba(70,120,255,1)'
  x.shadowBlur = 56
  x.strokeStyle = 'rgba(170,205,255,.85)'
  x.lineWidth = 3
  rrect(x, pad, pad, w, h, Math.min(r * w, h / 2, w / 2))
  x.stroke()
  x.stroke()
  return (gen[key] = { tex: canvasTex(c), padX: pad / w, padY: pad / h })
}

const wordCache = new Map()
function wordTex(o) {
  const key = JSON.stringify([o.text, o.lines, o.gap, o.out])
  let r = wordCache.get(key)
  if (!r) {
    r = wordCanvas(o)
    wordCache.set(key, r)
  }
  const tex = canvasTex(r.canvas)
  return { ...r, tex }
}
function wordCanvas(o) {
  const lines = o.lines || [o.text]
  const SZ = 400
  const c0 = document.createElement('canvas').getContext('2d')
  const font = (s) => `800 ${s}px "Inter Tight", "Helvetica Neue", Arial, sans-serif`
  c0.font = font(SZ)
  if ('letterSpacing' in c0) c0.letterSpacing = `${-0.02 * SZ}px`
  const m = (t) => c0.measureText(t).width
  let maxW = 0
  const slotChar = 'O'
  const parts = lines.map((l) => {
    if (o.gap) {
      const i = l.indexOf(' ')
      const left = l.slice(0, i)
      const right = l.slice(i + 1)
      const sw = m(slotChar) + SZ * 0.06
      const total = m(left) + sw + m(right)
      maxW = Math.max(maxW, total)
      return { gap: true, left, right, sw, total }
    }
    const total = m(l)
    maxW = Math.max(maxW, total)
    return { l, total }
  })
  // fit very long words into a sane texture width
  const fs = Math.min(SZ, (1300 / maxW) * SZ)
  const k = fs / SZ
  const capH = fs * 0.73
  const lh = capH * 1.12
  const pad = fs * 0.22
  const W = Math.ceil(maxW * k + pad * 2)
  const H = Math.ceil(capH + lh * (lines.length - 1) + pad * 2)
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const x = c.getContext('2d')
  x.font = font(fs)
  if ('letterSpacing' in x) x.letterSpacing = `${-0.02 * fs}px`
  x.textBaseline = 'alphabetic'
  let slot = null
  parts.forEach((p, i) => {
    const base = pad + capH + i * lh
    const g = x.createLinearGradient(0, base - capH, 0, base)
    if (o.out) {
      x.strokeStyle = 'rgba(205,222,255,.9)'
      x.lineWidth = fs * 0.012
      x.shadowColor = 'rgba(70,120,255,.9)'
      x.shadowBlur = fs * 0.06
    } else {
      g.addColorStop(0, '#ffffff')
      g.addColorStop(0.5, '#dbe6ff')
      g.addColorStop(1, '#5f8dff')
      x.fillStyle = g
      x.shadowColor = 'rgba(60,110,255,.55)'
      x.shadowBlur = fs * 0.1
    }
    const draw = (t, px) => (o.out ? x.strokeText(t, px, base) : x.fillText(t, px, base))
    const startX = pad + (maxW * k - p.total * k) / 2
    if (p.gap) {
      draw(p.left, startX)
      const lw = x.measureText(p.left).width
      slot = { x0: startX + lw, x1: startX + lw + p.sw * k, y0: base - capH, y1: base }
      draw(p.right, startX + lw + p.sw * k)
    } else draw(p.l, startX)
  })
  return { canvas: c, W, H, textW: maxW * k, capH, slot }
}

/* ---------------- videos ---------------- */
const vids = new Map()
let vidHost = null
function vid(k) {
  let v = vids.get(k)
  if (v) return v
  if (!vidHost) {
    vidHost = document.createElement('div')
    vidHost.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;overflow:hidden;opacity:.01;pointer-events:none;z-index:-1'
    document.body.appendChild(vidHost)
  }
  const el = document.createElement('video')
  el.muted = true
  el.defaultMuted = true
  el.loop = true
  el.playsInline = true
  el.setAttribute('playsinline', '')
  el.setAttribute('webkit-playsinline', '')
  el.preload = 'none'
  el.src = videoUrl(k)
  vidHost.appendChild(el)
  v = { k, el, tex: null, want: false, ready: false }
  vids.set(k, v)
  return v
}
function vidTexture(v) {
  if (!v.tex) {
    v.tex = new THREE.VideoTexture(v.el)
    v.tex.colorSpace = THREE.SRGBColorSpace
    v.tex.minFilter = THREE.LinearFilter
    v.tex.generateMipmaps = false
  }
  return v.tex
}

/* ---------------- geometry helpers ---------------- */
const unit = new THREE.PlaneGeometry(1, 1)
function coverGeo(texAspect, frameAspect, focusV = 0.55) {
  const g = new THREE.PlaneGeometry(1, 1)
  const uv = g.attributes.uv
  let u0 = 0
  let u1 = 1
  let v0 = 0
  let v1 = 1
  if (texAspect < frameAspect) {
    const r = texAspect / frameAspect
    const c = clamp(focusV, r / 2, 1 - r / 2)
    v0 = c - r / 2
    v1 = c + r / 2
  } else if (texAspect > frameAspect) {
    const r = frameAspect / texAspect
    u0 = 0.5 - r / 2
    u1 = 0.5 + r / 2
  }
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0))
  }
  return g
}
const mkMat = (o = {}) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, ...o })

/* ---------------- state ---------------- */
let renderer, scene, camera, root, dustPts
const built = new Map()
const ptr = { x: 0, y: 0, tx: 0, ty: 0 }
let gyro = { on: false, base: null }
let flashEl = null
let lastAspect = 0
let dprCap = 1.5
let dprNow = 1.5
let ema = 0.016
let sinceAdjust = 0
let frameNo = 0
let buildQueue = 0

const aspectOf = (k, isVid) => {
  if (isVid) return 540 / 960
  const c = CUT[k]
  return c ? c[0] / c[1] : 0.75
}

/* ---------------- object factories ---------------- */
// Every factory returns { group, ents:[{m, base, near?, fadeIn?}], place(), update(ctx) }
const F = {}

F.orb = (o, seg) => {
  const gem = o.s < 1.25 && !o.glass
  const m = new THREE.SpriteMaterial({ map: gem ? gemTex() : glassTex(), color: new THREE.Color(o.c), transparent: true, depthWrite: false, opacity: o.a })
  const sp = new THREE.Sprite(m)
  const group = new THREE.Group()
  group.add(sp)
  const ph = Math.random() * 6
  return {
    group,
    ents: [{ m, base: o.a * 0.8, near: [3, 14] }],
    place() {
      const d = DW - o.z
      group.position.set((o.pan || 0) * panBase(DW) + o.X * compW(d), o.Y * visH(d), seg.Z + o.z)
      const s = o.s * 0.5 * visH(d)
      sp.scale.set(s, s, 1)
    },
    update(c) {
      const k = o.drift ? 1.6 : 1
      sp.position.x = Math.sin(c.t * 0.25 + ph) * 0.8 * k
      sp.position.y = Math.cos(c.t * 0.2 + ph) * 0.6 * k + (o.drift ? Math.sin(c.t * 0.11 + ph * 2) * 0.8 : 0)
    },
  }
}

F.ring = (o, seg) => {
  const m = new THREE.SpriteMaterial({ map: ringTex(), color: 0xbcd4ff, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.85 })
  const sp = new THREE.Sprite(m)
  const group = new THREE.Group()
  group.add(sp)
  return {
    group,
    ents: [{ m, base: 0.85, near: [3, 12] }],
    place() {
      const d = DW - o.z
      group.position.set(o.X * compW(d), o.Y * visH(d), seg.Z + o.z)
      const s = o.s * 0.75 * visH(d)
      sp.scale.set(s, s, 1)
      group._s = s
    },
    update(c) {
      const k = 1 + Math.sin(c.t * 0.7) * 0.025
      sp.scale.set(group._s * k, group._s * k, 1)
    },
  }
}

F.word = (o, seg, ch, pill) => {
  const wt = wordTex(o)
  wt.tex.userData.own = true
  const m = mkMat({ map: wt.tex, opacity: 1 })
  const mesh = new THREE.Mesh(unit, m)
  const group = new THREE.Group()
  group.add(mesh)
  const ents = [{ m, base: 1, near: [2, 9] }]
  let pillMesh = null
  let behind = null
  if (o.gap && pill && wt.slot) {
    const v = vid(pill.k)
    const pm = mkMat({ opacity: 1 })
    pillMesh = new THREE.Mesh(unit, pm)
    pillMesh.position.z = 0.02
    group.add(pillMesh)
    ents.push({ m: pm, base: 1, near: [1.6, 5], vid: v, poster: pill.k, wz: seg.Z + o.z })
    const bm = mkMat({ opacity: 1 })
    behind = new THREE.Mesh(unit, bm)
    group.add(behind)
    ents.push({ m: bm, base: 1, fadeIn: [15, 11], vid: v, poster: pill.k, near: [0.5, 1.5], wz: seg.Z + o.z - 9 })
    loadTex(posterUrl(pill.k), ch).then((t) => {
      if (ch.dead) return
      if (t) {
        pm.map = t
        bm.map = t
        pm.alphaMap = roundedAlpha(0.5, 0.5)
        pm.needsUpdate = bm.needsUpdate = true
      }
    })
  }
  return {
    group,
    ents,
    place() {
      const d = DW - o.z
      const cw = compW(d)
      const cwW = o.gap ? cw : visH(d) * Math.min(view.aspect * 0.92, 1.12)
      const planeW = (o.w * 0.88 * cwW * wt.W) / wt.textW
      const k = planeW / wt.W
      mesh.scale.set(planeW, wt.H * k, 1)
      const halfH = (wt.H * k) / visH(d) / 2
      const wy = Math.min(o.Y, (view.aspect > 0.9 ? 0.4 : 0.46) - halfH * (view.aspect > 0.9 ? 0.9 : 0.8))
      group.position.set((o.pan || 0) * panBase(DW) + (o.X || 0) * cw, wy * visH(d), seg.Z + o.z)
      group.rotation.z = o.rotZ || 0
      if (pillMesh) {
        const sx = (wt.slot.x0 + wt.slot.x1) / 2 - wt.W / 2
        const sy = -((wt.slot.y0 + wt.slot.y1) / 2 - wt.H / 2)
        const pw = (wt.slot.x1 - wt.slot.x0) * 0.84 * k
        const ph = wt.capH * 1.0 * k
        pillMesh.position.set(sx * k, sy * k, 0.02)
        pillMesh.scale.set(pw, ph, 1)
        pillMesh.material.alphaMap = roundedAlpha(pw / ph, 0.5)
        // the world behind the pill: sized to fill the screen from where the camera ends up
        const fit = 5
        const bh = visH(fit) * 1.06
        const bw = bh * (540 / 960)
        behind.position.set(sx * k, sy * k, -9)
        behind.scale.set(bw, bh, 1)
        behind.material.alphaMap = null
      }
    },
    update() {},
  }
}

function addCardMesh(ent, ch, urlPoster, isVid, k) {
  // texture arrives later
  loadTex(urlPoster, ch).then((t) => {
    if (ch.dead || !t) return
    ent.m.map = t
    ent.m.needsUpdate = true
    ent.loaded = true
  })
}

F.card = (o, seg, ch) => {
  const isVid = !!o.vid
  const asp = aspectOf(o.k, isVid)
  const group = new THREE.Group()
  const m = mkMat({ opacity: 1 })
  const mesh = new THREE.Mesh(unit, m)
  group.add(mesh)
  const ents = []
  const main = { m, base: 1, near: o.full ? [0.6, 2] : [1.4, 4.5], vid: isVid ? vid(o.k) : null, poster: o.k }
  ents.push(main)
  const round = o.round ?? 0
  if (round > 0) m.alphaMap = roundedAlpha(asp, round)
  let glow = null
  let glowMat = null
  if (!o.full) {
    const fg = frameGlow(asp, round)
    glowMat = new THREE.MeshBasicMaterial({ map: fg.tex.tex || fg.tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 })
    glow = new THREE.Mesh(unit, glowMat)
    glow.position.z = -0.05
    group.add(glow)
    ents.push({ m: glowMat, base: 0.9, near: [1.4, 4.5] })
  }
  addCardMesh(main, ch, isVid ? posterUrl(o.k) : photoUrl(o.k), isVid, o.k)
  const fitD = o.fitDist
  return {
    group,
    ents,
    place() {
      const d = DW - o.z
      let h = o.full ? o.h * visH(d) : Math.min(o.h * visH(d), (0.88 * compW(d)) / asp)
      if (fitD) h = visH(fitD) * 1.06
      const w = h * asp
      mesh.scale.set(w, h, 1)
      if (glow) {
        const fg = frameGlow(asp, round)
        glow.scale.set(w * (1 + fg.padX * 2), h * (1 + fg.padY * 2), 1)
      }
      group.position.set((o.pan || 0) * panBase(DW) + o.X * compW(d), o.Y * visH(d), seg.Z + o.z)
      group.rotation.set(0, o.rotY || 0, o.rotZ || 0)
      group._rot = [o.rotY || 0, o.rotZ || 0]
    },
    update(c) {
      group.rotation.y = group._rot[0] + Math.sin(c.t * 0.5 + o.z) * 0.025 + ptr.x * 0.06
      group.rotation.z = group._rot[1] + Math.sin(c.t * 0.4 + o.X * 9) * 0.01
    },
  }
}

F.cut = (o, seg, ch) => {
  const [W, H, x0, y0, x1, y1] = CUT[o.k]
  const x0u = o.clipLeft ?? x0
  const group = new THREE.Group()
  const m = mkMat({ opacity: 1 })
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', '#ifdef USE_MAP\ndiffuseColor.a *= smoothstep(0.0, 0.2, vMapUv.y);\n#endif\n#include <opaque_fragment>')
  }
  let geo = unit
  const cl = o.clipLeft || 0
  if (cl > 0) {
    geo = new THREE.PlaneGeometry(1, 1)
    const uv = geo.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setX(i, cl + uv.getX(i) * (1 - cl))
  }
  const mesh = new THREE.Mesh(geo, m)
  group.add(mesh)
  // soft light behind her
  const hm = new THREE.SpriteMaterial({ map: radialTex(), color: 0x3a6bff, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.8 })
  const halo = new THREE.Sprite(hm)
  halo.position.z = -1.2
  group.add(halo)
  const ent = { m, base: 1, near: [1.5, 5] }
  loadTex(cutUrl(o.k), ch).then((t) => {
    if (ch.dead || !t) return
    m.map = t
    m.needsUpdate = true
  })
  const ph = Math.random() * 6
  return {
    group,
    ents: [ent, { m: hm, base: 0.8, near: [2, 8] }],
    place() {
      const d = DW - o.z
      const vh = visH(d)
      const ratio = ((x1 - x0u) * W) / H / (y1 - y0)
      const hh = Math.min(o.h, (1.08 * compW(d)) / (vh * ratio))
      const imgH = (hh * vh) / (y1 - y0)
      const imgW = (imgH * W) / H
      const cx = (x0u + x1) / 2
      const sx = o.X * compW(d) - (cx - 0.5) * imgW
      const sy = o.Yb * vh + (y1 - 0.5) * imgH
      group.position.set((o.pan || 0) * panBase(DW), 0, seg.Z + o.z)
      mesh.scale.set(imgW * (1 - cl), imgH, 1)
      mesh.position.set(sx + (cl * imgW) / 2, sy, 0)
      halo.position.set(o.X * compW(d), o.Yb * vh + hh * vh * 0.5, -1.2)
      const hs = hh * vh * 1.45
      halo.scale.set(hs * 0.8, hs, 1)
      group._base = sy
    },
    update(c) {
      mesh.position.y = group._base + Math.sin(c.t * 0.7 + ph) * 0.07
      group.rotation.y = ptr.x * 0.09
    },
  }
}

// film strips floating by, two frames each, photos over clips
const STRIP_PHOTOS = ['hallmirror', 'bench', 'scrubs', 'corsetmirror', 'couch', 'ruffle', 'leopard', 'sunset', 'camel', 'headwrap']
const STRIP_CLIPS = ['oldhair', 'tt24', 'outfit', 'purple', 'scrubsvid', 'fleece', 'glassessnap', 'mirror23', 'thanks', 'pink']
F.strip = (o, seg, ch) => {
  const group = new THREE.Group()
  const ents = []
  const FW = 2.6
  const FH = 3.2
  const BRD = 0.62
  const GAP = 0.3
  const SW = FW + BRD * 2
  const SH = FH * 2 + GAP * 3
  const items = []
  const PX = 80
  // film base with sprocket holes, shared by all strips
  const bc = document.createElement('canvas')
  bc.width = Math.round(SW * PX)
  bc.height = Math.round(SH * PX)
  const bx = bc.getContext('2d')
  bx.fillStyle = '#06070c'
  rrect(bx, 0, 0, bc.width, bc.height, 14)
  bx.fill()
  bx.strokeStyle = 'rgba(180,205,255,.22)'
  bx.lineWidth = 2
  rrect(bx, 1, 1, bc.width - 2, bc.height - 2, 14)
  bx.stroke()
  bx.globalCompositeOperation = 'destination-out'
  const holes = Math.floor(SH / 0.5)
  for (let i = 0; i < holes; i++) {
    const y = ((i + 0.5) * bc.height) / holes
    for (const cx of [BRD * PX * 0.5, bc.width - BRD * PX * 0.5]) {
      rrect(bx, cx - 11, y - 15, 22, 30, 6)
      bx.fill()
    }
  }
  bx.globalCompositeOperation = 'source-over'
  bx.fillStyle = '#ffb347'
  bx.font = '600 20px "Inter Tight", Arial, sans-serif'
  bx.textAlign = 'center'
  const baseTex = canvasTex(bc)
  baseTex.userData.own = true
  const N = 10
  for (let k = 0; k < N; k++) {
    const g = new THREE.Group()
    const bm = mkMat({ map: baseTex, opacity: 1 })
    const base = new THREE.Mesh(unit, bm)
    const RO = 200 - k * 12
    base.renderOrder = RO + 1
    base.scale.set(SW, SH, 1)
    g.add(base)
    ents.push({ m: bm, base: 1, near: [3, 9], item: g })
    const gm = new THREE.MeshBasicMaterial({ map: frameGlow(SW / SH, 0.04).tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 })
    const gl = new THREE.Mesh(unit, gm)
    gl.position.z = -0.06
    gl.renderOrder = RO
    const fgl = frameGlow(SW / SH, 0.04)
    gl.scale.set(SW * (1 + fgl.padX * 2), SH * (1 + fgl.padY * 2), 1)
    g.add(gl)
    ents.push({ m: gm, base: 0.45, near: [3, 9], item: g })
    const keys = [
      { k: STRIP_PHOTOS[k % STRIP_PHOTOS.length], vid: false },
      { k: STRIP_CLIPS[k % STRIP_CLIPS.length], vid: true },
    ]
    keys.forEach((f, j) => {
      const asp = aspectOf(f.k, f.vid)
      const geo = coverGeo(asp, FW / FH, f.vid ? 0.5 : 0.6)
      const fm = mkMat({ opacity: 1 })
      const mesh = new THREE.Mesh(geo, fm)
      mesh.renderOrder = RO + 2
      mesh.scale.set(FW, FH, 1)
      mesh.position.set(0, j === 0 ? SH / 2 - GAP - FH / 2 : -SH / 2 + GAP + FH / 2, 0.02)
      g.add(mesh)
      const ent = { m: fm, base: 1, near: [3, 9], vid: f.vid ? vid(f.k) : null, poster: f.k, item: g }
      ents.push(ent)
      loadTex(f.vid ? posterUrl(f.k) : photoUrl(f.k), ch).then((t) => {
        if (ch.dead || !t) return
        fm.map = t
        fm.needsUpdate = true
      })
    })
    // frame number
    const nc = document.createElement('canvas')
    nc.width = 256
    nc.height = 48
    const nx = nc.getContext('2d')
    nx.fillStyle = '#ffb347'
    nx.font = '600 28px "Inter Tight", Arial, sans-serif'
    nx.fillText(`${11 + k}A  ▸  ${12 + k}`, 8, 34)
    const numTex = canvasTex(nc)
    numTex.userData.own = true
    const nm = mkMat({ map: numTex, opacity: 0.9 })
    const nmesh = new THREE.Mesh(unit, nm)
    nmesh.renderOrder = RO + 3
    nmesh.scale.set(1.6, 0.3, 1)
    nmesh.position.set(-SW / 2 + 1.0, 0, 0.03)
    g.add(nmesh)
    ents.push({ m: nm, base: 0.9, near: [3, 9], item: g })
    g._k = k
    items.push(g)
    group.add(g)
  }
  return {
    group,
    ents,
    place() {
      const cwRef = compW(13.5)
      items.forEach((g) => {
        const k = g._k
        const side = k % 2 ? 1 : -1
        const xo = Math.max(2.1, cwRef * 0.29)
        g.position.set(side * xo + Math.sin(k * 2.1) * 0.5, visH(13.5) * 0.17 + Math.sin(k * 1.7) * 0.7, seg.Z - 4 - k * 5.4)
        g.rotation.set(0, -side * (0.34 + Math.sin(k) * 0.08), side * 0.05 + Math.sin(k * 1.3) * 0.03)
        g._r = g.rotation.y
        g._y = g.position.y
      })
    },
    update(c) {
      items.forEach((g) => {
        g.position.y = g._y + Math.sin(c.t * 0.5 + g._k * 1.7) * 0.18
        g.rotation.y = g._r + ptr.x * 0.05
      })
    },
  }
}

F.dust = (o, seg) => {
  const N = 420
  const pos = new Float32Array(N * 3)
  const col = new Float32Array(N * 3)
  const sp = new Float32Array(N)
  const c1 = new THREE.Color(0xffb36b)
  const c2 = new THREE.Color(0xff6a9a)
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 22
    pos[i * 3 + 1] = (Math.random() - 0.5) * 20
    pos[i * 3 + 2] = seg.Z - 25 + Math.random() * 40
    const c = c1.clone().lerp(c2, Math.random())
    col.set([c.r, c.g, c.b], i * 3)
    sp[i] = 0.4 + Math.random() * 1.2
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
  const m = new THREE.PointsMaterial({ map: radialTex(), size: 0.32, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 })
  const pts = new THREE.Points(geo, m)
  const group = new THREE.Group()
  group.add(pts)
  return {
    group,
    ents: [{ m, base: 0.9 }],
    place() {},
    update(c) {
      const a = geo.attributes.position
      for (let i = 0; i < N; i++) {
        let y = a.getY(i) + sp[i] * c.dt * 0.9
        if (y > 10) y = -10
        a.setY(i, y)
      }
      a.needsUpdate = true
    },
  }
}

/* ---------------- chapters ---------------- */
function buildChapter(seg) {
  const ch = { seg, group: new THREE.Group(), objs: [], dead: false }
  const pill = seg.c.objs.find((o) => o.t === 'pill')
  for (const o of seg.c.objs) {
    if (o.t === 'pill') continue
    const f = F[o.t]
    if (!f) continue
    const ob = f(o, seg, ch, pill)
    ob.o = o
    ob.a = 1
    ob.group.visible = true
    ch.group.add(ob.group)
    ch.objs.push(ob)
  }
  // a few small bubbles drifting behind her, always at the edges so they never cross a face
  if (seg.c.objs.some((o) => o.t === 'cut' || o.t === 'card' || o.t === 'word')) {
    const r = (n) => { const x = Math.sin((seg.i + 1) * 91.7 + n * 37.1) * 43758.5453; return x - Math.floor(x) }
    for (let n = 0; n < 3; n++) {
      const side = n % 2 ? 1 : -1
      const o = { t: 'orb', X: side * (0.34 + r(n) * 0.12), Y: -0.25 + r(n + 5) * 0.6, z: -9 - r(n + 9) * 8, s: n === 2 ? 0.5 : 0.28 + r(n + 3) * 0.14, c: n === 2 ? '#cfe6ff' : '#5f9bff', a: 0.85, pan: 0, drift: 1 }
      const ob = F.orb(o, seg)
      ob.o = o
      ob.a = 1
      ch.group.add(ob.group)
      ch.objs.push(ob)
    }
  }
  ch.objs.forEach((ob) => ob.place())
  root.add(ch.group)
  return ch
}
function disposeChapter(ch) {
  ch.dead = true
  root.remove(ch.group)
  ch.group.traverse((n) => {
    if (n.isMesh || n.isPoints) {
      if (n.geometry && n.geometry !== unit) n.geometry.dispose()
      const ms = Array.isArray(n.material) ? n.material : [n.material]
      ms.forEach((m) => {
        if (m.map && m.map.userData && m.map.userData.own) m.map.dispose()
        m.dispose()
      })
    }
  })
  releaseTex(ch)
}

function layoutAll() {
  built.forEach((ch) => ch.objs.forEach((ob) => ob.place()))
}

/* ---------------- public API ---------------- */
export const WEBGL_OK = (() => {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
})()

let bgMat
const BG_FRAG = `
precision highp float;
varying vec2 vUv;
uniform float uT, uS, uA;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 uv = vUv;
  vec2 p = vec2((uv.x - .5) * uA, uv.y - .5);
  float t = uT * .05 + uS * .35;
  // slow domain warp = the silky folds
  vec2 q = p;
  q += .16 * vec2(sin(p.y * 2.6 + t * 1.3 + 1.0), cos(p.x * 2.3 - t * 1.1));
  q += .08 * vec2(sin(q.y * 5.0 - t * 1.7), cos(q.x * 4.6 + t * 1.4));
  // base: royal blue at the bottom, azure up top
  float g = smoothstep(-.62, .62, q.y + .06 * sin(q.x * 3.0 + t));
  vec3 navy = vec3(.035, .09, .46);
  vec3 cobalt = vec3(.085, .24, .86);
  vec3 azure = vec3(.14, .52, .97);
  vec3 sky = vec3(.46, .76, .99);
  vec3 col = mix(navy, cobalt, smoothstep(0., .45, g));
  col = mix(col, azure, smoothstep(.4, .9, g));
  // light drifts through as two soft ribbons
  float rib = sin(q.x * 2.1 + q.y * 3.2 - t * 2.0);
  float band = smoothstep(.55, 1., rib) * smoothstep(.1, .85, g);
  col = mix(col, sky, band * .42);
  // one pale bloom that wanders (upper area, away from the text)
  vec2 b1 = vec2(.34 * sin(t * .9 + 1.), .27 + .06 * cos(t * 1.3));
  float d1 = length((p - b1) * vec2(.8, 1.1));
  col += vec3(.30, .45, .30) * exp(-d1 * d1 * 9.) * .55;
  // deep swell low and left so type always sits on dark
  vec2 b2 = vec2(-.3 + .1 * cos(t), -.34);
  float d2 = length((p - b2) * vec2(.7, 1.));
  col = mix(col, navy * .8, exp(-d2 * d2 * 5.) * .55);
  // tiny grain to stop banding, like the soft-print references
  col += (hash(gl_FragCoord.xy + fract(uT)) - .5) * .028;
  gl_FragColor = vec4(col, 1.);
}`
export function createEngine(canvas, { flash } = {}) {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' })
  renderer.setClearColor(BG, 1)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  scene = new THREE.Scene()
  scene.fog = new THREE.Fog(BG, 30, 140)
  camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 400)
  bgMat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uS: { value: 0 }, uA: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 1.0, 1.0); }',
    fragmentShader: BG_FRAG,
    depthTest: false,
    depthWrite: false,
    fog: false,
  })
  const bgMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat)
  bgMesh.frustumCulled = false
  bgMesh.renderOrder = -1000
  scene.add(bgMesh)
  camera.rotation.order = 'YXZ'
  root = new THREE.Group()
  scene.add(root)
  flashEl = flash || null

  // dust that hangs in the whole route
  const N = 3600
  const last = SEGS[SEGS.length - 1]
  const zEnd = last.Z - 60
  const pos = new Float32Array(N * 3)
  const col = new Float32Array(N * 3)
  const cA = new THREE.Color(0xbfdcff)
  const cB = new THREE.Color(0xffffff)
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 34
    pos[i * 3 + 1] = (Math.random() - 0.5) * 28
    pos[i * 3 + 2] = 30 + Math.random() * (zEnd - 30)
    const c = cA.clone().lerp(cB, Math.random() * Math.random())
    col.set([c.r, c.g, c.b], i * 3)
  }
  const dg = new THREE.BufferGeometry()
  dg.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  dg.setAttribute('color', new THREE.BufferAttribute(col, 3))
  dustPts = new THREE.Points(dg, new THREE.PointsMaterial({ map: radialTex(), size: 0.17, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 }))
  dustPts.frustumCulled = false
  scene.add(dustPts)

  const onPtr = (e) => {
    ptr.tx = (e.clientX / window.innerWidth - 0.5) * 2
    ptr.ty = -(e.clientY / window.innerHeight - 0.5) * 2
  }
  window.addEventListener('pointermove', onPtr, { passive: true })
  const onGyro = (e) => {
    if (e.gamma == null) return
    if (!gyro.base) gyro.base = { g: e.gamma, b: e.beta }
    ptr.tx = clamp((e.gamma - gyro.base.g) / 22, -1, 1)
    ptr.ty = clamp(-(e.beta - gyro.base.b) / 22, -1, 1)
  }

  const api = {
    resize() {
      const w = window.innerWidth
      const h = window.innerHeight
      view.w = w
      view.h = h
      view.aspect = w / h
      dprNow = Math.min(window.devicePixelRatio || 1, dprCap)
      renderer.setPixelRatio(dprNow)
      renderer.setSize(w, h, false)
      camera.aspect = view.aspect
      camera.updateProjectionMatrix()
      if (Math.abs(view.aspect - lastAspect) > 1e-4) {
        lastAspect = view.aspect
        layoutAll()
      }
    },

    async enableGyro() {
      try {
        if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
          const r = await DeviceOrientationEvent.requestPermission()
          if (r !== 'granted') return
        }
        if (!('ontouchstart' in window)) return
        window.addEventListener('deviceorientation', onGyro, { passive: true })
        gyro.on = true
      } catch {
        /* optional */
      }
    },

    // fetch everything into the browser cache, build the first chapters, wait for fonts
    async preload(onProgress) {
      try {
        await Promise.all([document.fonts.load('800 100px "Inter Tight"'), document.fonts.load('italic 400 40px "Instrument Serif"')])
      } catch {
        /* fall back */
      }
      const files = new Set()
      CHAPTERS.forEach((c) => c.objs.forEach((o) => {
        if (o.t === 'cut') files.add(cutUrl(o.k))
        if (o.t === 'card') files.add(o.vid ? posterUrl(o.k) : photoUrl(o.k))
        if (o.t === 'pill') files.add(posterUrl(o.k))
        if (o.t === 'strip') {
          STRIP_PHOTOS.forEach((k) => files.add(photoUrl(k)))
          STRIP_CLIPS.forEach((k) => files.add(posterUrl(k)))
        }
      }))
      const list = [...files]
      let done = 0
      await Promise.all(
        list.map(
          (u) =>
            new Promise((res) => {
              const im = new Image()
              const fin = () => {
                done++
                onProgress && onProgress(Math.round((done / list.length) * 100))
                res()
              }
              im.onload = im.onerror = fin
              im.src = u
            })
        )
      )
      // draw every giant word now, so nothing has to be drawn while she scrolls
      for (const c of CHAPTERS) for (const o of c.objs) if (o.t === 'word') { wordTex(o).tex.dispose(); await new Promise((r) => setTimeout(r, 0)) }
      // first two chapters ready, shaders compiled
      for (let i = 0; i < 2; i++) built.set(i, buildChapter(SEGS[i]))
      try {
        renderer.compile(scene, camera)
      } catch {
        /* ignore */
      }
      await new Promise((r) => setTimeout(r, 250))
    },

    // iOS wants a play() inside the tap before it lets a clip play later
    unlockVideos() {
      const keys = new Set()
      CHAPTERS.forEach((c) => c.objs.forEach((o) => {
        if ((o.t === 'card' && o.vid) || o.t === 'pill') keys.add(o.k)
        if (o.t === 'strip') STRIP_CLIPS.forEach((k) => keys.add(k))
      }))
      keys.forEach((k) => {
        const v = vid(k)
        const p = v.el.play()
        if (p && p.then) p.then(() => v.el.pause()).catch(() => {})
      })
    },

    frame(sc, t, dt) {
      frameNo++
      ema += (dt - ema) * 0.05
      sinceAdjust++
      if (sinceAdjust > 90) {
        sinceAdjust = 0
        const want = ema > 0.026 ? Math.max(0.85, dprNow - 0.25) : ema < 0.0185 ? Math.min(Math.min(window.devicePixelRatio || 1, dprCap), dprNow + 0.25) : dprNow
        if (Math.abs(want - dprNow) > 0.01) {
          dprNow = want
          renderer.setPixelRatio(dprNow)
          renderer.setSize(view.w, view.h, false)
        }
      }
      const cam = cameraAt(sc)
      const seg = cam.seg
      const cur = seg.i
      // chapters in memory: the one we're in, and two ahead
      for (let i = Math.max(0, cur - 1); i <= Math.min(SEGS.length - 1, cur + 2); i++) {
        if (!built.has(i) && buildQueue < 1) {
          buildQueue++
          built.set(i, buildChapter(SEGS[i]))
        }
      }
      buildQueue = 0
      for (const [i, ch] of built) if (i < cur - 1 || i > cur + 2) {
        disposeChapter(ch)
        built.delete(i)
      }

      ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 3)
      ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 3)

      const cw0 = compW(DW)
      let cx = (cam.x / PANK) * panBase(DW) + cam.xc * cw0 + ptr.x * cw0 * 0.045
      let cy = cam.y * visH(DW) + ptr.y * cw0 * 0.03
      let roll = cam.roll
      if (seg.c.sway) {
        const trav = seg.Z + DW - cam.z
        const k = 1 - cam.travel
        cx += Math.sin(trav * 0.11) * cw0 * 0.16 * k
        cy += Math.sin(trav * 0.07 + 1) * cw0 * 0.06 * k
        roll += Math.sin(trav * 0.09) * 0.05 * k
      }
      camera.position.set(cx, cy, cam.z)
      camera.rotation.set(ptr.y * 0.018, cam.yaw - ptr.x * 0.03, roll, 'YXZ')
      const fov = FOV + cam.fov
      if (Math.abs(camera.fov - fov) > 0.01) {
        camera.fov = fov
        camera.updateProjectionMatrix()
      }
      if (flashEl) {
        flashEl.style.opacity = cam.flash.toFixed(3)
        flashEl.style.visibility = cam.flash > 0.004 ? 'visible' : 'hidden'
      }

      const ctx = { t, dt }
      const wanted = new Set()
      const cand = []
      for (const [i, ch] of built) {
        const curBlock = i === cur ? blockIndex(seg, cam.travel > 0 ? 0.999 : cam.p) : i < cur ? 99 : 0
        ch.group.visible = i === cur || (i === cur + 1 && cam.travel > 0.01)
        if (!ch.group.visible) continue
        const chA = i === cur ? 1 : sm(0.02, 0.3, cam.travel)
        for (const ob of ch.objs) {
          const o = ob.o
          let target = 1
          if (o.show) target = curBlock >= o.show[0] && curBlock <= o.show[1] ? 1 : 0
          ob.a += (target - ob.a) * Math.min(1, dt * 3.2)
          ob.group.visible = ob.a > 0.01
          if (!ob.group.visible) continue
          const baseZ = ch.seg.Z + (o.z || 0)
          for (const e of ob.ents) {
            const ez = e.item ? e.item.position.z : e.wz ?? baseZ
            const d = camera.position.z - ez
            let a = ob.a * e.base * chA
            if (e.near) {
              a *= sm(e.near[0], e.near[1], d)
              if (d < 0) a = 0
            }
            if (e.fadeIn) a *= 1 - sm(e.fadeIn[1], e.fadeIn[0], d)
            e.m.opacity = a
            if (e.vid) {
              const v = e.vid
              if (a > 0.02 && d < 48 && d > -2) cand.push([d, v])
              if (v.ready && e.m.map !== v.tex) {
                e.m.map = v.tex
                e.m.needsUpdate = true
              }
            }
          }
          ob.update && ob.update(ctx)
        }
      }
      cand.sort((p, q) => p[0] - q[0])
      for (let i = 0; i < cand.length && wanted.size < 3; i++) wanted.add(cand[i][1])
      // clips only play while someone can see them
      if (frameNo % 6 === 0) {
        vids.forEach((v) => {
          if (wanted.has(v)) {
            if (v.el.paused) {
              v.el.preload = 'auto'
              const p = v.el.play()
              if (p && p.catch) p.catch(() => {})
            }
            if (!v.ready && v.el.readyState >= 2 && v.el.currentTime > 0) {
              vidTexture(v)
              v.ready = true
            }
          } else if (!v.el.paused) v.el.pause()
        })
      }
      bgMat.uniforms.uT.value = t
      bgMat.uniforms.uS.value = sc * 0.0016
      bgMat.uniforms.uA.value = view.aspect
      renderer.render(scene, camera)
    },
    destroy() {
      window.removeEventListener('pointermove', onPtr)
      window.removeEventListener('deviceorientation', onGyro)
      built.forEach(disposeChapter)
      built.clear()
      renderer.dispose()
    },
  }
  return api
}
