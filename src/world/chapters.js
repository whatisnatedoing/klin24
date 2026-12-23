// The film, chapter by chapter. Positions are in "screen fractions": X -0.5..0.5 across, Y -0.5..0.5 up,
// z is depth in world units (0 = where she is standing, negative = further away, positive = nearer to you).
// `pan` says where the camera is looking from when that object was composed (the camera glides between pans).
const orb = (X, Y, z, s, c, a = 0.9, pan = 0) => ({ t: 'orb', X, Y, z, s, c, a, pan })
const word = (text, o) => ({ t: 'word', text, ...o })
const cut = (k, o) => ({ t: 'cut', k, ...o })
const card = (k, o) => ({ t: 'card', k, ...o })
const vcard = (k, o) => ({ t: 'card', k, vid: true, ...o })
const BLUE = '#2a56ff'
const CYAN = '#00b4ff'
const VIOLET = '#6b3dff'
const WARM = '#ff7a2f'
const ROSE = '#ff3d7a'

export const CHAPTERS = [
  // 1
  {
    id: 'hey',
    objs: [
      orb(-0.1, 0.1, -30, 1.7, BLUE, 0.95),
      orb(0.5, 0.4, -22, 1.0, CYAN, 0.85),
      orb(-0.55, 0.0, -24, 1.1, VIOLET, 0.75),
      word('KLIN', { X: 0, Y: 0.3, z: -9, w: 0.86 }),
      cut('hey', { X: 0, Yb: -0.5, z: 0, h: 0.76 }),
    ],
    cams: [{ dz: 0 }, { dz: -3 }],
    blocks: [
      { intro: true, hero: true, html: 'Hey Baby Klin<span class="nx">nnnnn</span>,' },
      { t: 'guess who woke up *24* today??!!!', style: 'zoom', sz: 'xl' },
    ],
    h: 260,
  },
  // 2
  {
    id: 'amazing',
    objs: [
      orb(0.55, -0.15, -18, 1.3, WARM, 0.9),
      orb(-0.5, 0.35, -26, 1.4, BLUE, 0.9),
      orb(0.3, 0.45, -12, 0.7, ROSE, 0.6),
      card('camel', { X: 0, Y: 0.06, z: 0, h: 0.68, rotY: 0.1, round: 0.07 }),
    ],
    cams: [{ x: -0.04, dz: 0 }, { x: 0.05, dz: -4 }],
    blocks: [
      { t: "Gosh, you're an amazing woman.", style: 'mask', sz: 'l' },
      { t: "There's a million things I could tell you about how special you are to me, and they still won't scratch the surface.", style: 'focus' },
    ],
  },
  // 3
  {
    id: 'favorite',
    objs: [
      orb(0.4, 0.0, -24, 1.4, ROSE, 0.8),
      orb(-0.5, 0.3, -30, 1.5, BLUE, 0.9),
      orb(0.4, 0.0, -24, 1.4, WARM, 0.8, 1.15),
      orb(-0.4, 0.2, -30, 1.5, BLUE, 0.9, 1.15),
      orb(0.4, 0.1, -24, 1.4, VIOLET, 0.8, 2.3),
      orb(-0.4, 0.3, -30, 1.5, CYAN, 0.8, 2.3),
      word('MY', { X: 0, Y: 0.22, z: -14, w: 0.7 }),
      word('FAVORITE', { X: 0, Y: 0.22, z: -14, w: 0.98, pan: 1.15 }),
      word('PERSON', { X: 0, Y: 0.22, z: -14, w: 0.98, pan: 2.3 }),
      cut('sunset', { X: 0.04, Yb: -0.5, z: 0, h: 0.72 }),
      cut('leopard', { X: 0, Yb: -0.5, z: 0, h: 0.5, pan: 1.15 }),
      cut('burgundy', { X: 0, Yb: -0.5, z: 0, h: 0.74, pan: 2.3 }),
    ],
    cams: [{ x: 0, at: 0.06 }, { x: 0.05, dz: -2, at: 0.26 }, { x: 1.15, yaw: -0.05, at: 0.42 }, { x: 1.2, dz: -2, at: 0.58 }, { x: 2.3, yaw: -0.05, at: 0.74 }, { x: 2.35, dz: -2, at: 0.95 }],
    blocks: [
      { t: "Asides my nuclear family, you're my *favorite* person in the whole wide world.", style: 'words' },
      { t: 'Well hopefully someday I won\'t need to "asides my nuclear family", cause you\'d be it.', style: 'rise' },
      { t: 'You inspire me in so many ways.', style: 'slide', sz: 'l' },
      { t: "I wake up everyday and I want to be a better person, and it's partly because of you.", style: 'focus' },
      { t: 'Because I know you expect nothing less from me, and also because if the time ever comes, I want to be *worthy* of you.', style: 'focus' },
    ],
  },
  // 4
  {
    id: 'muse',
    objs: [
      orb(-0.5, 0.0, -22, 1.3, BLUE, 0.95),
      orb(0.5, 0.35, -18, 1.0, CYAN, 0.9),
      word('MUSE', { X: 0, Y: 0.34, z: -16, w: 0.9 }),
      card('reddoor', { X: -0.2, Y: 0.1, z: -3, h: 0.4, rotY: 0.28, rotZ: 0.05, round: 0.06 }),
      vcard('outfit', { X: 0.2, Y: 0.06, z: 3, h: 0.42, rotY: -0.28, rotZ: -0.05, round: 0.06 }),
    ],
    cams: [{ x: -0.05 }, { x: 0.05, dz: -3 }, { x: 0, dz: -6 }],
    blocks: [
      { t: "You're my creative *muse*.", style: 'words', cls: 'glass' },
      { t: 'I want to tell you about every idea that pops into my head.', style: 'rise', cls: 'glass' },
    ],
  },
  // 5
  {
    id: 'soft',
    objs: [
      orb(0, 0.1, -26, 2.0, VIOLET, 0.95),
      orb(0.5, -0.2, -20, 1.2, ROSE, 0.7),
      orb(-0.5, 0.3, -20, 1.2, BLUE, 0.9),
      word('SOFT', { X: 0, Y: 0.33, z: -16, w: 0.8, show: [0, 2] }),
      card('bluedress', { X: 0, Y: 0.05, z: 0, h: 0.62, rotY: -0.12, round: 0.07, show: [0, 2] }),
    ],
    cams: [{}, { dz: -2 }, { dz: -4 }],
    blocks: [
      { t: "You're the most vulnerable I've ever been with a person.", style: 'type' },
      { t: 'I never thought I had or could even have this level of softness until I met you.', style: 'type' },
      { t: "You've unlocked parts of me that I didn't even know existed,", style: 'mask' },
    ],
  },
  // 6: fly into the O of WORLD
  {
    id: 'world',
    objs: [
      orb(0, 0.1, -26, 1.8, BLUE, 1),
      orb(0.5, 0.4, -18, 1.0, CYAN, 0.9),
      word('W RLD', { X: 0, Y: 0.2, z: -6, w: 0.84, gap: true }),
      { t: 'pill', k: 'grad' },
    ],
    cams: [{ dz: 0, at: 0.1 }, { dz: -26, x: -0.092, y: 0.275, at: 0.6 }],
    blocks: [
      { t: 'and now I just want to kick everybody out', style: 'rise' },
      { t: 'and give you the *world*.', style: 'zoom', sz: 'l' },
    ],
    h: 300,
  },
  // 7
  {
    id: 'years',
    objs: [
      orb(0.5, 0.2, -24, 1.3, CYAN, 0.9),
      orb(-0.5, -0.1, -30, 1.5, BLUE, 0.95),
      orb(0.5, 0.2, -24, 1.3, VIOLET, 0.8, 1.15),
      orb(0.5, 0.2, -24, 1.3, CYAN, 0.8, 2.3),
      word('YEARS', { X: 0, Y: 0.24, z: -13, w: 1.0, rotZ: -0.12 }),
      cut('hallway', { X: 0.06, Yb: -0.5, z: 0, h: 0.8 }),
      card('hallmirror', { X: 0, Y: 0.04, z: 0, h: 0.66, rotY: -0.22, rotZ: 0.04, round: 0.06, pan: 1.15 }),
      vcard('mirror23', { X: 0, Y: 0.04, z: 0, h: 0.66, rotY: 0.22, rotZ: -0.04, round: 0.06, pan: 2.3 }),
    ],
    cams: [{ x: 0, at: 0.1 }, { x: 0.05, at: 0.3 }, { x: 1.15, yaw: -0.05, at: 0.55 }, { x: 2.3, yaw: -0.05, at: 0.9 }],
    blocks: [
      { t: "It's going to be *4 years* since I've known you next year,", style: 'words' },
      { t: "and I can't believe how fast time flies.", style: 'slide' },
    ],
    h: 300,
  },
  // 8
  {
    id: 'queen',
    objs: [
      orb(0, 0.1, -26, 1.8, BLUE, 1),
      orb(0.5, 0.4, -20, 1.0, CYAN, 0.9),
      word('QUEEN', { X: 0, Y: 0.3, z: -12, w: 0.98 }),
      cut('stare', { X: -0.02, Yb: -0.5, z: 0, h: 0.5 }),
    ],
    cams: [{ dz: 0 }, { dz: -4 }, { dz: -8 }],
    blocks: [
      { t: 'I know I stress you out a whole lot and can be very stubborn sometimes,', style: 'rise' },
      { t: "but like I said, I'm working on stressing you less,", style: 'mask' },
      { t: 'plis bear with me my queen, *kusuk*.', style: 'chars', sz: 'l' },
    ],
  },
  // 9
  {
    id: 'void',
    objs: [orb(0, 0.05, -22, 2.4, BLUE, 1), orb(0, 0.05, -14, 1.0, '#6f97ff', 0.8), { t: 'ring', X: 0, Y: 0.05, z: -10, s: 0.9 }],
    cams: [{ dz: 0 }, { dz: -6 }],
    blocks: [
      { t: 'I know this sounds like a thing people say in movies,', style: 'rise', pos: 'c' },
      { t: "but there's no day that passes that I don't think about you.", style: 'zoom', pos: 'c', sz: 'l' },
    ],
  },
  // 10
  {
    id: 'crossing',
    objs: [
      orb(0.4, 0.0, -24, 1.4, ROSE, 0.85),
      orb(-0.5, 0.3, -28, 1.4, BLUE, 0.9),
      orb(0.4, 0.0, -24, 1.4, WARM, 0.8, 1.15),
      orb(0.4, 0.0, -24, 1.4, VIOLET, 0.85, 2.3),
      orb(0.4, 0.0, -24, 1.4, ROSE, 0.85, 3.45),
      word('THE BEST', { X: 0, Y: 0.27, z: -14, w: 0.98, rotZ: -0.1, lines: ['THE', 'BEST'] }),
      cut('tiedye', { X: 0, Yb: -0.5, z: 0, h: 0.7 }),
      vcard('scrubsvid', { X: 0, Y: 0.04, z: 0, h: 0.66, rotY: 0.2, round: 0.06, pan: 1.15 }),
      vcard('fleece', { X: 0, Y: 0.04, z: 0, h: 0.66, rotY: -0.2, round: 0.06, pan: 2.3 }),
      cut('headwrap', { X: -0.04, Yb: -0.5, z: 0, h: 0.68, pan: 3.45 }),
    ],
    cams: [{ x: 0, at: 0.1 }, { x: 1.15, yaw: -0.05, at: 0.4 }, { x: 2.3, yaw: -0.05, at: 0.65 }, { x: 3.45, yaw: -0.05, at: 0.9 }],
    blocks: [
      { t: 'Crossing paths with you has been one of the *best* things to ever happen to me,', style: 'words' },
      { t: "and I can't wait till I'm able to show you", style: 'slide' },
      { t: 'just how much you mean to me.', style: 'spaced' },
    ],
  },
  // 11
  {
    id: 'app',
    voiceSlot: false,
    objs: [
      orb(0, 0.0, -26, 1.6, VIOLET, 0.9),
      orb(0.5, -0.3, -20, 1.2, ROSE, 0.8),
      orb(0.5, -0.3, -20, 1.2, BLUE, 0.9, 1.15),
      orb(-0.4, 0.3, -24, 1.2, CYAN, 0.8, 2.3),
      word('KLIN', { X: 0, Y: 0.26, z: -13, w: 0.98, out: true }),
      word('KLIN', { X: 0, Y: 0.26, z: -13, w: 0.98, out: true, pan: 1.15 }),
      word('KLIN', { X: 0, Y: 0.26, z: -13, w: 0.98, out: true, pan: 2.3 }),
      vcard('glassessnap', { X: 0, Y: 0.05, z: 0, h: 0.66, rotY: 0.12, round: 0.07 }),
      cut('glasses1', { X: -0.02, Yb: -0.5, z: 0, h: 0.68, pan: 1.15 }),
      cut('glasses2', { X: 0.02, Yb: -0.5, z: 0, h: 0.68, pan: 2.3 }),
    ],
    cams: [{ x: 0, at: 0.08 }, { x: 0.05, at: 0.3 }, { x: 1.15, yaw: -0.05, at: 0.45 }, { x: 1.2, at: 0.6 }, { x: 2.3, yaw: -0.05, at: 0.75 }, { x: 2.35, at: 0.95 }],
    blocks: [
      { t: 'So you remember the Relationship App I told you about?', style: 'mask' },
      { t: 'Well I started working on it, I chose a name for it and I wanted to get your permission to use it, that was why I was calling the other day.', style: 'focus' },
      { t: 'The link to the landing page is at the bottom of this page.', style: 'rise' },
      { t: "The app is about 87% complete right now and I'll send you a video of the prototype.", style: 'focus' },
      { t: 'I designed that app to be something you and I could use, you were the muse behind the whole thing,', style: 'focus' },
      { t: 'and I think the name should give that away.', style: 'chars', sz: 'l' },
    ],
  },
  // 12
  {
    id: 'perfection',
    objs: [
      orb(0.4, 0.0, -24, 1.4, ROSE, 0.8),
      orb(-0.5, 0.3, -28, 1.4, BLUE, 0.95),
      orb(0.4, 0.0, -24, 1.4, VIOLET, 0.8, 1.15),
      orb(-0.4, 0.3, -28, 1.4, CYAN, 0.8, 1.15),
      word('PERFECT', { X: 0, Y: 0.28, z: -14, w: 0.98 }),
      word('PERFECT', { X: 0, Y: 0.28, z: -14, w: 0.98, pan: 1.15, out: true }),
      cut('couch', { X: 0, Yb: -0.52, z: 0, h: 0.66 }),
      cut('ruffle', { X: 0, Yb: -0.54, z: 0, h: 0.72, pan: 1.15 }),
    ],
    cams: [{ x: 0, at: 0.12 }, { x: 0.05, dz: -2, at: 0.35 }, { x: 1.15, yaw: -0.05, at: 0.62 }, { x: 1.2, dz: -3, at: 0.9 }],
    blocks: [
      { t: "I've never met anyone that I really like and makes me want to be better spiritually.", style: 'focus' },
      { t: "That's how I know there's something special about you.", style: 'rise' },
      { t: "You're literally *perfection*.", style: 'chars', sz: 'xl' },
      { t: "You're everything I want in a person. You're everything any sane person would want in a partner.", style: 'slide' },
    ],
  },
  // 13
  {
    id: 'end',
    voice: true,
    objs: [orb(0, 0.05, -22, 2.6, BLUE, 1), orb(0, 0.05, -14, 1.2, '#7fa3ff', 0.9), orb(0, 0.05, -8, 0.5, '#cfe0ff', 0.7), { t: 'ring', X: 0, Y: 0.05, z: -10, s: 1.1 }],
    cams: [{ dz: 0 }, { dz: -8 }],
    blocks: [
      { t: "And that's why I plan to see this to the end.", style: 'zoom', pos: 'c', sz: 'l' },
      { t: "And if it so happens that we don't end up together, you're still going to remain one of the best things to ever happen to me.", style: 'focus', pos: 'c' },
      { t: "Nothing's ever taking that from you.", style: 'mask', pos: 'c', sz: 'l' },
    ],
  },
  // 14: the film strip, as a corridor of film you fly through
  {
    id: 'strip',
    len: 120,
    ease: 'linear',
    sway: true,
    objs: [orb(0, 0, -40, 2.4, BLUE, 0.9), { t: 'strip' }],
    cams: [{ dz: 0 }, { dz: -10 }, { dz: -20 }, { dz: -32 }, { dz: -42 }, { dz: -50 }],
    blocks: [
      { t: 'And on this day I pray that the Lord bless you and keep you,', style: 'words' },
      { t: 'I pray that the Lord make His face shine upon you and be gracious to you.', style: 'focus' },
      { t: 'I pray that the Lord turn His face toward you and give you *peace*.', style: 'rise' },
      { t: "I also want you to know that I'll always be in your corner.", style: 'spaced' },
      { t: 'Always.', style: 'chars', sz: 'xl' },
      { t: 'Supporting you in whatever you do.', style: 'slide', sz: 'l' },
    ],
    h: 820,
  },
  // 15
  {
    id: 'birthday',
    objs: [
      orb(0, 0.05, -26, 2.0, WARM, 0.9),
      orb(0.5, 0.3, -20, 1.2, ROSE, 0.9),
      orb(-0.5, -0.2, -22, 1.4, BLUE, 0.95),
      vcard('pink', { X: 0, Y: 0, z: -4, h: 1.12, round: 0, full: true, show: [0, 0] }),
      word('HAPPY', { X: 0, Y: 0.36, z: -18, w: 0.8, show: [1, 1] }),
      word('BIRTHDAY', { X: 0, Y: 0.24, z: -12, w: 0.98, show: [1, 1] }),
      cut('balcony', { X: 0.02, Yb: -0.5, z: 0, h: 0.68, show: [1, 1], clipLeft: 0.24 }),
      { t: 'dust' },
    ],
    cams: [{ dz: 0 }, { dz: -5 }],
    blocks: [
      { t: 'Happy Birthday Nankling Christabel Andrew.', style: 'mask' },
      { t: "You're an *angel*.", style: 'words', sz: 'xl' },
    ],
  },
  // 16
  {
    id: 'link',
    objs: [orb(0, 0.1, -28, 2.0, BLUE, 1), orb(0.5, -0.3, -20, 1.1, VIOLET, 0.8), orb(-0.5, 0.3, -20, 1.1, CYAN, 0.8)],
    cams: [{ dz: 0 }, { dz: -6 }],
    blocks: [{ link: true }],
    h: 190,
  },
]
