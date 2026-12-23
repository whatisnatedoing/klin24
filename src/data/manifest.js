const B = import.meta.env.BASE_URL || './'
export const url = (f) => `${B}media/${f}`

const img = (src, pos = '50% 35%') => ({ t: 'img', src: `${src}.webp`, pos })
const vid = (src, pos = '50% 35%') => ({ t: 'vid', src: `${src}.mp4`, poster: `${src}.poster.webp`, pos })

// pos = object-position, tuned so her face stays in frame when a portrait photo is cropped to a phone
export const M = {
  hey: img('hey', '50% 32%'),
  camel: img('camel', '54% 28%'),
  sunset: img('sunset', '46% 24%'),
  leopard: img('leopard', '50% 36%'),
  burgundy: img('burgundy', '46% 26%'),
  reddoor: img('reddoor', '50% 62%'),
  ruffle: img('ruffle', '50% 52%'),
  bluedress: img('bluedress', '34% 42%'),
  hallway: img('hallway', '56% 24%'),
  hallmirror: img('hallmirror', '30% 40%'),
  glasses1: img('glasses1', '32% 30%'),
  glasses2: img('glasses2', '45% 34%'),
  stare: img('stare', '46% 42%'),
  couch: img('couch', '56% 22%'),
  balcony: img('balcony', '60% 28%'),
  bench: img('bench', '45% 62%'),
  corsetmirror: img('corsetmirror', '30% 30%'),
  scrubs: img('scrubs', '28% 45%'),
  tiedye: img('tiedye', '50% 62%'),
  headwrap: img('headwrap', '25% 45%'),

  thanks: vid('thanks', '50% 40%'),
  mirror23: vid('mirror23', '25% 40%'),
  tt24: vid('tt24', '50% 58%'),
  grad: vid('grad', '50% 24%'),
  outfit: vid('outfit', '50% 45%'),
  scrubsvid: vid('scrubsvid', '35% 55%'),
  fleece: vid('fleece', '40% 50%'),
  purple: vid('purple', '50% 55%'),
  pink: vid('pink', '50% 40%'),
  glassessnap: vid('glassessnap', '50% 45%'),
  oldhair: vid('oldhair', '50% 45%'),
}

// Each picture's own dark colour (r,g,b). Used only to tint the soft shade under the words, so nothing is recoloured.
const TONES = {"balcony":"33,19,20","bench":"33,12,20","bluedress":"29,22,18","burgundy":"33,31,29","camel":"33,25,19","corsetmirror":"33,29,27","couch":"33,24,20","fleece":"33,29,30","glasses1":"33,25,20","glasses2":"33,27,24","glassessnap":"33,23,18","grad":"25,23,20","hallmirror":"33,25,19","hallway":"33,26,20","headwrap":"33,29,18","hey":"27,21,19","leopard":"33,30,27","mirror23":"24,15,12","oldhair":"33,16,19","outfit":"33,33,29","pink":"33,26,22","purple":"33,31,28","reddoor":"33,24,24","ruffle":"30,33,29","scrubs":"33,29,31","scrubsvid":"33,29,33","stare":"33,30,29","sunset":"33,28,26","thanks":"20,16,17","tiedye":"33,31,19","tt24":"26,22,20"}
Object.keys(M).forEach((k) => (M[k].tone = TONES[k] || '9,8,10'))

// Cut-out portraits (public/media/cut/*.webp): [width, height, subject x0, y0, x1, y1] as fractions of the frame.
export const CUT = {"balcony":[1200,1600,0.24,0.191,0.904,1.0],"bench":[828,1104,0.047,0.368,0.681,1.0],"bluedress":[768,1024,0.103,0.384,0.596,1.0],"burgundy":[1085,1600,0.332,0.275,0.718,1.0],"camel":[1080,1350,0.308,0.256,0.837,1.0],"corsetmirror":[900,1600,0.0,0.358,0.563,0.997],"couch":[1200,1600,0.022,0.262,0.842,1.0],"glasses1":[1200,1600,0.0,0.288,0.741,1.0],"glasses2":[1200,1600,0.0,0.216,0.812,1.0],"hallmirror":[1200,1600,0.001,0.29,0.624,1.0],"hallway":[1200,1600,0.21,0.185,0.817,1.0],"headwrap":[1200,1600,0.0,0.343,0.605,1.0],"hey":[1092,1365,0.011,0.163,0.989,1.0],"leopard":[1200,1600,0.002,0.267,0.957,1.0],"reddoor":[828,1104,0.31,0.531,0.698,1.0],"ruffle":[1200,1600,0.097,0.413,0.775,1.0],"scrubs":[900,1600,0.0,0.394,0.518,0.941],"stare":[1200,1600,0.0,0.291,0.922,1.0],"sunset":[1080,1350,0.293,0.131,0.726,1.0],"tiedye":[1200,1600,0.121,0.422,0.772,1.0]}

// Where to put a cut-out so that the SUBJECT is h svh tall, centred at cx vw, with its feet bt svh above the bottom edge.
export function fit(k, h, cx = 50, bt = 0, dx = 0) {
  const [w, ih, x0, y0, x1, y1] = CUT[k]
  const fh = h / (y1 - y0)
  const fw = (fh * w) / ih
  const bcx = (x0 + x1) / 2
  return {
    height: `${fh}svh`,
    width: `${fw}svh`,
    left: `calc(${cx}vw + ${dx}svh - ${bcx * fw}svh)`,
    bottom: `${bt - (1 - y1) * fh}svh`,
  }
}
export const cutUrl = (k) => url(`cut/${k}.webp`)
