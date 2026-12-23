import { Scene } from './Scene.jsx'
import { Strip } from './Strip.jsx'
import { Reply } from './Reply.jsx'
import { Giant } from './Art.jsx'

const STRIP_PHOTOS = ['hallmirror', 'bench', 'scrubs', 'corsetmirror', 'couch', 'ruffle', 'leopard', 'sunset', 'camel', 'balcony', 'headwrap', 'glasses2']
const STRIP_CLIPS = ['oldhair', 'tt24', 'outfit', 'purple', 'scrubsvid', 'fleece', 'glassessnap', 'mirror23', 'thanks', 'pink']

// Slide each length of film across the screen, in opposite directions.
function reels(tl, { q }) {
  q('.reel').forEach((el, i) => {
    const dist = () => Math.max(0, el.offsetWidth - el.parentElement.offsetWidth)
    const dir = i % 2 === 0 ? -1 : 1
    tl.fromTo(
      el,
      { x: () => (dir < 0 ? 0 : -dist()) },
      { x: () => (dir < 0 ? -dist() : 0), duration: 1, ease: 'none' },
      0
    )
  })
}

// WORLD: a pill-shaped window sits where the O would be, then opens up to the whole screen.
function WorldWord() {
  return (
    <div className="world" aria-hidden="true">
      <span>W</span>
      <i className="slot" />
      <span>RLD</span>
    </div>
  )
}
function world(tl, { q, R }) {
  const lay = q('[data-l="0"]')[0]
  const slot = q('.slot')[0]
  const pill = () => {
    const r = slot.getBoundingClientRect()
    const W = window.innerWidth
    const H = window.innerHeight
    return `inset(${r.top}px ${W - r.right}px ${H - r.bottom}px ${r.left}px round ${r.width / 2}px)`
  }
  tl.fromTo(lay, { clipPath: pill }, { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 0.12, ease: 'power2.inOut' }, R[0][1] - 0.1)
  tl.to(q('.world'), { autoAlpha: 0, duration: 0.05 }, R[0][1] - 0.07)
}

const PILL = 'inset(15% 29% 20% 29% round 999px)'
const OPEN = 'inset(0% 0% 0% 0% round 0px)'

export function Film() {
  return (
    <main>
      {/* 1: hero */}
      <Scene
        id="hey"
        first
        glow="blue"
        h={190}
        layers={[{ k: 'hey', kind: 'cut', h: 74, cx: 50, bt: 0, intro: true, from: 1, to: 1.06 }]}
        blocks={[
          {
            m: 0,
            intro: true,
            w: 6,
            node: (
              <p className="hero">
                Hey Baby Klin<span className="nx">nnn</span>,
              </p>
            ),
          },
        ]}
      >
        <Giant lines={['KLIN']} fs={41} y={14} intro />
      </Scene>

      {/* 2 */}
      <Scene
        id="emails"
        glow="warm"
        layers={[{ k: 'camel', kind: 'full', clip: [PILL, OPEN], clipAt: 0.05, clipDur: 0.2, from: 1.0, to: 1.07 }]}
        blocks={[
          { m: 0, t: 'So I got tired of emails and decided to do something a bit different this time.' },
          {
            m: 0,
            t: "I've said it before, but I don't think I can ever get tired of telling you how much you mean to me. I can't wait till I'm able to show you.",
          },
        ]}
      >
      </Scene>

      {/* 3 */}
      <Scene
        id="favorite"
        glow="warm"
        side="l"
        layers={[
          { k: 'sunset', kind: 'cut', h: 66, cx: 56, bt: 0 },
          { k: 'leopard', kind: 'cut', h: 60, cx: 50, bt: -4 },
          { k: 'burgundy', kind: 'cut', h: 72, cx: 50, bt: 0 },
        ]}
        blocks={[
          { m: 0, t: "You're my *favorite* person." },
          { m: 0, t: "You're such an amazing woman, and talking to you is my favorite thing to do, ever." },
          { m: 1, t: "You're so supportive, and so caring." },
          { m: 1, t: 'Nobody keeps me in check the way you do.' },
          { m: 2, t: "I strive to be a better person every day, and you're one of the reasons why." },
          { m: 2, t: 'I value your opinion so much.' },
        ]}
      >
        <Giant lines={[['MY', 3], ['FAVORITE', 1], ['PERSON', 1.35]]} fs={17} y={11} />
      </Scene>

      {/* 4 */}
      <Scene
        id="taste"
        glow="blue"
        layers={[
          { k: 'reddoor', kind: 'card', rot: -3, vars: { '--ct': 24, '--ch': 48 } },
          { k: 'outfit', kind: 'card', rot: 3, vars: { '--ct': 24, '--ch': 48 } },
        ]}
        blocks={[
          { m: 0, cls: 'glass', t: "I've told you this before, but if I work on a project and I send it to you and you think it's fine," },
          { m: 1, cls: 'glass', t: "and I send it to the client and they don't like it, I already know they have to be the problem." },
          { m: 1, cls: 'glass', t: "Cause your taste is *exquisite*, and it can't be compromised." },
        ]}
      >
        <Giant lines={['TASTE']} fs={31} y={6} />
      </Scene>

      {/* 5 */}
      <Scene
        id="goduser"
        glow="halo"
        h={230}
        blocks={[{ cls: 'mid big2', t: 'I want to be to you all that you are to me, so help me God.' }]}
      />

      {/* 6 */}
      <Scene
        id="glad"
        glow="violet"
        layers={[
          { k: 'bluedress', kind: 'card', rot: -2 },
          { k: 'thanks', kind: 'full' },
        ]}
        blocks={[
          { cls: 'mid', t: 'Sometimes I think about what my life would feel like if I never met you.' },
          { cls: 'mid', t: 'Would I have known what it really meant to actually love someone?' },
          { m: 0, t: "Honestly, I'm glad I don't have to know that," },
          { m: 1, t: "cause our paths crossed, and I'm so glad they did." },
        ]}
      >
        <Giant lines={['GLAD']} fs={38} y={4} from={2} />
      </Scene>

      {/* 7 */}
      <Scene
        id="impact"
        glow="cyan"
        layers={[
          { k: 'hallway', kind: 'cut', h: 78, cx: 54, bt: 0 },
          { k: 'hallmirror', kind: 'card', rot: 4 },
          { k: 'mirror23', kind: 'card', rot: -3 },
        ]}
        blocks={[
          { m: 0, t: "You've impacted my life in ways you'll never know." },
          { m: 1, t: "I'm so glad I got to know you." },
          { m: 2, t: "I'm going to cherish meeting and knowing you, *always*." },
        ]}
      >
        <Giant lines={['IMPACT']} fs={27} y={18} r={-8} />
      </Scene>

      {/* 8 */}
      <Scene
        id="listen"
        glow="violet"
        voice
        layers={[
          { k: 'glassessnap', kind: 'card', rot: 3 },
          { k: 'glasses1', kind: 'cut', h: 68, cx: 46, bt: 0 },
          { k: 'glasses2', kind: 'cut', h: 68, cx: 52, bt: 0 },
        ]}
        blocks={[
          { m: 0, t: 'I love listening to you so much.' },
          {
            m: 1,
            t: 'I love how smart and intellectual you are, and I love that we can talk about literally anything in the world.',
          },
          {
            m: 2,
            t: "You're so, so smart. I'm going to keep getting better at listening to you, and at taking your advice.",
          },
        ]}
      >
        <Giant lines={['LISTEN']} fs={27} y={12} out />
      </Scene>

      {/* 9 */}
      <Scene
        id="fight"
        glow="blue"
        layers={[{ k: 'stare', kind: 'cut', h: 72, cx: 47, bt: -2, from: 1, to: 1.06 }]}
        blocks={[
          { m: 0, t: "Fighting for you is something I'll never stop." },
          { m: 0, t: 'Cause what exactly is the alternative?' },
          { m: 0, t: "I can't see any." },
        ]}
      >
        <Giant lines={['NEVER']} fs={34} y={9} />
      </Scene>

      {/* 10 */}
      <Scene
        id="exception"
        glow="wine"
        layers={[
          { k: 'tiedye', kind: 'cut', h: 70, cx: 50, bt: 0 },
          { k: 'scrubsvid', kind: 'card', rot: -3 },
          { k: 'fleece', kind: 'card', rot: 3 },
          { k: 'headwrap', kind: 'cut', h: 66, cx: 42, bt: 0 },
        ]}
        blocks={[
          { m: 0, t: "I really, really love that you're the *exception*." },
          { m: 1, t: 'And what I mean by that is, I always know I can connect with you, about anything.' },
          { m: 2, t: "I'm not a calls person, but left to me, I'd call you every second of every day." },
          { m: 3, t: "And with you, I can be completely vulnerable. You're the exception." },
        ]}
      >
        <Giant lines={[['THE', 2.3], ['EXCEPTION', 1]]} fs={14.5} y={12} r={-7} />
      </Scene>

      {/* 11 */}
      <Scene
        id="godsent"
        glow="halo2"
        h={230}
        blocks={[{ cls: 'mid big2', t: "It's going to be very difficult to prove you're not God-sent to me." }]}
      />

      {/* 12: the film strip */}
      <Scene
        id="strip"
        glow="deep"
        wide
        h={760}
        build={reels}
        blocks={[
          { t: "You're so, so beautiful. I never get tired of looking at your pictures, or your videos." },
          { t: "My heart still misses a beat whenever I see a new picture of you on the gram that I didn't see first." },
          { t: 'I really, really love your face.' },
          { t: "We started talking in the year of the last election, meaning that by next year, I would've known you for 4 years." },
          { t: 'That is so insane, honestly.' },
          { t: 'I met you, and my life has not remained the same.' },
        ]}
      >
        <Strip rows={[STRIP_PHOTOS, STRIP_CLIPS]} />
      </Scene>

      {/* 13 */}
      <Scene
        id="world"
        glow="blue"
        build={world}
        layers={[{ k: 'grad', kind: 'full', from: 1.0, to: 1.06 }]}
        blocks={[
          { m: 0, t: "I can't wait to give you the *world*." },
          { m: 0, t: "Every day, I work hard so I'm able to, cause you deserve nothing less." },
        ]}
      >
        <WorldWord />
      </Scene>

      {/* 14 */}
      <Scene
        id="birthday"
        glow="warm"
        layers={[
          { k: 'pink', kind: 'full' },
          { k: 'balcony', kind: 'cut', h: 68, cx: 58, bt: 0, clip: 'inset(0 0 0 24%)' },
        ]}
        blocks={[
          { m: 0, cls: 'big', t: 'Happy Birthday, Nankling Andrew.' },
          { m: 1, t: 'You mean the world to me, and I hope you know that.' },
        ]}
      >
        <Giant lines={[['HAPPY', 1.45], ['BIRTHDAY', 1]]} fs={19} y={6} from={1} />
      </Scene>

      {/* 15 */}
      <Scene id="reply" last glow="deep" h={190} blocks={[{ cls: 'mid live', w: 30, node: <Reply /> }]} />
    </main>
  )
}
