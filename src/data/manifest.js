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
