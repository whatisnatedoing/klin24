const B = import.meta.env.BASE_URL || './'
export const url = (f) => `${B}media/${f}`

export const photoUrl = (k) => url(`3d/${k}.webp`)
export const cutUrl = (k) => url(`3d/cut/${k}.webp`)
export const videoUrl = (k) => url(`${k}.mp4`)
export const posterUrl = (k) => url(`${k}.poster.webp`)

// Cut-out portraits: [width, height, subject x0, y0, x1, y1] as fractions of the frame.
export const CUT = {"balcony":[1200,1600,0.24,0.191,0.904,1.0],"bench":[828,1104,0.047,0.368,0.681,1.0],"bluedress":[768,1024,0.103,0.384,0.596,1.0],"burgundy":[1085,1600,0.332,0.275,0.718,1.0],"camel":[1080,1350,0.308,0.256,0.837,1.0],"corsetmirror":[900,1600,0.0,0.358,0.563,0.997],"couch":[1200,1600,0.022,0.262,0.842,1.0],"glasses1":[1200,1600,0.0,0.288,0.741,1.0],"glasses2":[1200,1600,0.0,0.216,0.812,1.0],"hallmirror":[1200,1600,0.001,0.29,0.624,1.0],"hallway":[1200,1600,0.21,0.185,0.817,1.0],"headwrap":[1200,1600,0.0,0.343,0.605,1.0],"hey":[1092,1365,0.011,0.163,0.989,1.0],"leopard":[1200,1600,0.002,0.267,0.957,1.0],"reddoor":[828,1104,0.31,0.531,0.698,1.0],"ruffle":[1200,1600,0.097,0.413,0.775,1.0],"scrubs":[900,1600,0.0,0.394,0.518,0.941],"stare":[1200,1600,0.0,0.291,0.922,1.0],"sunset":[1080,1350,0.293,0.131,0.726,1.0],"tiedye":[1200,1600,0.121,0.422,0.772,1.0]}
