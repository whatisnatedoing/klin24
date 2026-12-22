import { Scene } from './Scene.jsx'
import { Graded } from './Graded.jsx'
import { Globe, Bokeh } from './Canvases.jsx'
import { Reply } from './Reply.jsx'
import { ScrollTrigger } from '../lib/gsap.js'
import { CONFIG } from '../data/config.js'
import { audio } from '../lib/audio.js'

// Act I is midnight-blue duotone. Act II drains to grey. Act III is full colour.
const BLUE = { duo: 1, b: 0.92 }

const FEARS = ["can't connect", 'hate calls', "can't be vulnerable"]
const REEL = ['hallmirror', 'oldhair', 'tt24', 'reddoor', 'outfit', 'purple', 'bench', 'scrubs', 'corsetmirror', 'couch']
const CREDITS = [
  ['Starring', 'Nankling Andrew'],
  ['Words by', 'Nate'],
  ['Music', 'Minefields', 'Faouzia & John Legend'],
  ['Taste & final approval', 'Klin'],
  ['Special thanks', 'The day our paths crossed'],
]

export function Film() {
  return (
    <main>
      {/* 1. TITLE */}
      <Scene
        id="s-title"
        h={150}
        first
        tone="void"
        build={(tl, { q }) => {
          tl.to(q('.title'), { opacity: 0, scale: 1.06, duration: 0.4 }, 0.3)
        }}
      >
        <i className="flare" />
        <div className="title">
          <p className="mono">a film for</p>
          <h1 className="ttl">Klin</h1>
          <p className="mono hint">
            <span>scroll slowly</span>
            <i />
          </p>
        </div>
      </Scene>

      {/* 2. HEY BABY KLINNNN */}
      <Scene
        id="s-hey"
        h={250}
        layers={[{ k: 'hey', ...BLUE, from: 1.02, to: 1.1 }]}
        blocks={[
          {
            m: 0,
            w: 16,
            node: (
              <h2 className="hey">
                <span className="l1" data-r>Hey Baby</span>
                <span className="l2" data-r>
                  Kli<span>n</span>
                  <span className="nx">n</span>
                  <span className="nx">n</span>
                  <span className="nx">n</span>,
                </span>
              </h2>
            ),
          },
        ]}
        build={(tl, { q, R }) => {
          const [s, e] = R[0]
          const len = e - s
          tl.fromTo(
            q('.nx'),
            { maxWidth: '0em', opacity: 0 },
            { maxWidth: '0.62em', opacity: 1, duration: len * 0.14, stagger: len * 0.13 },
            s + len * 0.42
          )
        }}
      />

      {/* 3. TIRED OF EMAILS */}
      <Scene
        id="s-tired"
        h={320}
        side="l"
        layers={[{ k: 'camel', ...BLUE, from: 1.03, to: 1.12 }]}
        blocks={[
          { m: 0, t: 'So I got tired of emails and decided to do something a bit different this time.' },
          {
            m: 0,
            t: "I've said it before, but I don't think I can ever get tired of telling you how much you mean to me. I can't wait till I'm able to show you.",
          },
        ]}
      />

      {/* 4. FAVOURITE PERSON */}
      <Scene
        id="s-fav"
        h={460}
        layers={[
          { k: 'sunset', ...BLUE, from: 1.03, to: 1.12 },
          { k: 'leopard', ...BLUE, from: 1.0, to: 1.1 },
          { k: 'burgundy', ...BLUE, from: 1.04, to: 1.13 },
        ]}
        blocks={[
          { m: 0, t: "You're my *favorite person,* despite everything we have and are still going through." },
          { m: 0, t: "You're such an amazing woman, and talking to you is my favorite thing to do, ever." },
          { m: 1, t: 'Nobody keeps me in check the way you do.' },
          { m: 2, t: "I strive to be a better person every day, and you're one of the reasons why." },
          { m: 2, t: "I can't afford to disappoint you; I value your opinion so much." },
        ]}
      />

      {/* 5. THE CLIENT */}
      <Scene
        id="s-client"
        h={430}
        side="l"
        align="end"
        layers={[{ k: 'outfit', duo: 1, b: 0.5, from: 1.06, to: 1.13 }]}
        blocks={[
          {
            m: 0,
            t: "I've told you this before, but if I work on a project and I send it to you and you think it's fine, and I send it to the client and they don't like it, I already know they have to be the problem.",
          },
          { m: 0, cls: 'big', t: "Cause your taste is *exquisite,* and it can't be compromised." },
        ]}
        build={(tl, { q, R }) => {
          const [s0, e0] = R[0]
          const [s1] = R[1]
          const L = e0 - s0
          tl.fromTo(q('.review .file'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.03 }, s0 + L * 0.1)
          tl.fromTo(q('.cmt.a'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.03 }, s0 + L * 0.42)
          tl.fromTo(q('.cmt.b'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.03 }, s0 + L * 0.66)
          tl.fromTo(q('.cmt.b .sk'), { '--strike': 0 }, { '--strike': 1, duration: 0.025 }, s0 + L * 0.9)
          tl.to(q('.cmt.b'), { opacity: 0.4, duration: 0.03 }, s0 + L * 0.93)
          tl.fromTo(
            q('.stamp'),
            { opacity: 0, scale: 2.6, rotate: -16 },
            { opacity: 1, scale: 1, rotate: -7, duration: 0.02, ease: 'power4.in' },
            s1 + 0.012
          )
          tl.fromTo(q('.impact'), { opacity: 0 }, { opacity: 0.7, duration: 0.004 }, s1 + 0.032)
          tl.to(q('.impact'), { opacity: 0, duration: 0.035 }, s1 + 0.036)
        }}
      >
        <i className="impact" />
        <div className="review">
          <div className="file">
            <i />
            final_v7.fig
            <em>sent for review</em>
          </div>
          <div className="cmt a">
            <b>Klin</b>
            <p>It's fine.</p>
            <i>✓</i>
          </div>
          <div className="cmt b">
            <b>Client</b>
            <p>
              <span className="sk">Doesn't like it.</span>
            </p>
            <i>✕</i>
          </div>
        </div>
        <div className="stamp">
          Approved
          <br />
          by Klin
        </div>
      </Scene>

      {/* 6. SO HELP ME GOD */}
      <Scene
        id="s-god"
        h={200}
        tone="void"
        blocks={[{ cls: 'big', t: 'I want to be all that you are to me, to you, *so help me God.*' }]}
      >
        <div className="orb" />
      </Scene>

      {/* 7. IF I NEVER MET YOU (grey, then blue floods in) */}
      <Scene
        id="s-flood"
        h={470}
        side="l"
        layers={[
          { k: 'ruffle', g: 1, b: 0.72, from: 1.02, to: 1.1 },
          { k: 'thanks', from: 1.02, to: 1.1, reveal: '50% 62%' },
        ]}
        blocks={[
          { m: 0, t: 'Sometimes I think about what my life would feel like if I never met you.' },
          {
            m: 0,
            grade: { '--b': 0.45 },
            t: 'Would it be less stressful? Less complicated? Would I have known what it really meant to actually love someone?',
          },
          {
            m: 1,
            t: "Honestly, I'm glad I don't have to know that, cause our paths crossed, and *I'm so glad they did.*",
          },
        ]}
        build={(tl, { q, R }) => {
          const [s] = R[2]
          tl.fromTo(q('.flood'), { opacity: 0, scale: 0.15 }, { opacity: 0.95, scale: 2.4, duration: 0.07, ease: 'power2.in' }, s)
          tl.to(q('.flood'), { opacity: 0, duration: 0.07 }, s + 0.07)
        }}
      >
        <i className="flood" />
      </Scene>

      {/* 8. COMPLICATED (the struck line) */}
      <Scene
        id="s-strike"
        h={620}
        layers={[
          { k: 'hallway', g: 0.6, b: 0.8, from: 1.03, to: 1.12 },
          { k: 'hallmirror', g: 0.25, b: 0.9, from: 1.02, to: 1.1 },
          { k: 'mirror23', b: 1, from: 1.0, to: 1.06 },
        ]}
        blocks={[
          {
            m: 0,
            t: "Things get very complicated between us sometimes, and ~a small part of me wishes we never crossed paths because of how painful it might feel in that moment in time,~ *but I know that's a lie.*",
          },
          { m: 1, t: "No matter how this ends, I'm so glad I got to know you." },
          { m: 1, t: "You've impacted my life in ways you'll never know." },
          {
            m: 2,
            t: "And if I don't end up spending the rest of my life with you (highly doubt it, but okay), I'm still going to cherish ever meeting and knowing you.",
          },
        ]}
        build={(tl, { q, R }) => {
          const [s, e] = R[0]
          const L = e - s
          const k = q('[data-b="0"] .k')
          tl.fromTo(k, { '--strike': 0 }, { '--strike': 1, duration: L * 0.05, stagger: L * 0.012 }, s + L * 0.6)
          tl.to(k, { color: '#5f729f', duration: L * 0.08 }, s + L * 0.66)
        }}
      />

      {/* 9. LISTENING */}
      <Scene
        id="s-listen"
        h={400}
        side="l"
        layers={[
          { k: 'glassessnap', from: 1.02, to: 1.08 },
          { k: 'glasses1', from: 1.03, to: 1.12 },
          { k: 'glasses2', from: 1.02, to: 1.1 },
        ]}
        blocks={[
          { m: 0, cls: 'big', t: 'I love *listening* to you so much.' },
          {
            m: 1,
            t: 'I love how smart and intellectual you are, and I love that we can talk about literally anything in the world.',
          },
          {
            m: 2,
            t: "I know I can be very stubborn a lot of times, and I know that I stress you out, but I hope you know that that's the last thing I ever want to do.",
          },
        ]}
        build={(tl, { sec }) => {
          if (CONFIG.voice) {
            ScrollTrigger.create({
              trigger: sec,
              start: 'top top',
              end: 'bottom bottom',
              onToggle: (s) => (s.isActive ? audio.playVoice() : audio.stopVoice()),
            })
          }
        }}
      >
        <div className="wave" aria-hidden="true">
          {Array.from({ length: 56 }, (_, i) => (
            <span
              key={i}
              style={{
                '--h': (0.18 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)) * 0.82).toFixed(2),
                animationDelay: `${(-(i * 0.137) % 1.9).toFixed(2)}s`,
                animationDuration: `${(1.5 + ((i * 7) % 10) / 12).toFixed(2)}s`,
              }}
            />
          ))}
        </div>
      </Scene>

      {/* 10. THE ALTERNATIVE */}
      <Scene
        id="s-alt"
        h={320}
        layers={[{ k: 'stare', ...BLUE, b: 0.8, from: 1.02, to: 1.1 }]}
        blocks={[
          { m: 0, t: "I know the future is very uncertain right now, but *fighting for you* is something I'll never stop." },
          { m: 0, cls: 'big', t: 'Cause what exactly is the alternative?' },
          { m: 0, cls: 'big', grade: { '--duo': 0, '--g': 0, '--b': 1.02 }, t: "I can't see any." },
        ]}
      />

      {/* 11. THE EXCEPTION */}
      <Scene
        id="s-except"
        h={520}
        side="l"
        layers={[
          { k: 'tiedye', b: 0.9, from: 1.03, to: 1.12 },
          { k: 'scrubsvid', from: 1.0, to: 1.06 },
          { k: 'fleece', from: 1.0, to: 1.06 },
          { k: 'headwrap', b: 0.95, from: 1.03, to: 1.12 },
        ]}
        blocks={[
          { m: 0, t: "I really, really love that you're *the exception* to all my fears or anything I don't like." },
          {
            m: 1,
            t: "And what I mean by that is, if I ever feel like I can't connect to anyone, I think about you, and I know I always can with you.",
          },
          { m: 2, t: "I hate calls, but left to me, I'd call you every second of every day." },
          {
            m: 3,
            t: "And if I don't think I can be vulnerable to anyone, I think about you again, and I know you're the exception.",
          },
        ]}
        build={(tl, { q, R }) => {
          tl.fromTo(q('.fears .fh'), { opacity: 0 }, { opacity: 1, duration: 0.03 }, R[0][0] + 0.06)
          FEARS.forEach((_, i) => {
            const [s, e] = R[i + 1]
            const L = e - s
            const row = q(`.fr-row[data-i="${i}"]`)[0]
            tl.fromTo(row, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.025 }, s + L * 0.1)
            tl.fromTo(row.querySelector('.fa'), { '--strike': 0 }, { '--strike': 1, duration: 0.03 }, s + L * 0.55)
            tl.fromTo(
              row.querySelectorAll('.ar, .fb'),
              { opacity: 0, x: -6 },
              { opacity: 1, x: 0, duration: 0.03, stagger: 0.012 },
              s + L * 0.62
            )
          })
        }}
      >
        <div className="fears">
          <p className="mono fh">everything I don't like</p>
          {FEARS.map((f, i) => (
            <div className="fr-row" data-i={i} key={f}>
              <span className="fa">{f}</span>
              <span className="ar">→</span>
              <span className="fb">Klin</span>
            </div>
          ))}
        </div>
      </Scene>

      {/* 12. GOD-SENT */}
      <Scene
        id="s-sent"
        h={190}
        tone="void"
        blocks={[{ cls: 'big', t: "It's going to be very difficult to prove you're not *God-sent* to me." }]}
      >
        <div className="orb" />
      </Scene>

      {/* 13. THE REEL */}
      <Scene
        id="s-reel"
        h={520}
        tone="strip-s"
        align="end"
        blocks={[
          {
            t: "We started talking in the year of the last election, meaning that by next year, I would've known you for 4 years.",
          },
          { t: 'That is so insane, honestly.' },
          { t: 'I met you, and *my life has not remained the same.*' },
        ]}
        build={(tl, { q }) => {
          const reel = q('.reel')[0]
          const dist = () => Math.max(0, reel.scrollWidth - window.innerWidth + window.innerWidth * 0.08)
          tl.fromTo(reel, { x: () => window.innerWidth * 0.06 }, { x: () => -dist(), duration: 0.88 }, 0.05)
        }}
      >
        <div className="strip">
          <div className="reel">
            {REEL.map((k, i) => (
              <div className="fr" key={k}>
                <Graded k={k} b={0.95} />
                <span className="no">{String(i + 1).padStart(2, '0')}</span>
              </div>
            ))}
          </div>
        </div>
      </Scene>

      {/* 14. THE WORLD */}
      <Scene
        id="s-world"
        h={400}
        tone="ctr"
        layers={[{ k: 'grad', b: 0.8, from: 1.1, to: 1.28 }]}
        blocks={[
          { m: 0, t: "I hate that I can't give you *the world* just yet." },
          { m: 0, t: "And every day, I work hard so I'm able to do that one day, cause you deserve nothing less." },
        ]}
        build={(tl, { q }) => {
          const lay = q('.lay')[0]
          tl.fromTo(
            lay,
            { clipPath: 'circle(78svh at 50% 47%)' },
            { clipPath: 'circle(13.5svh at 50% 47%)', duration: 0.3, ease: 'power2.inOut' },
            0.05
          )
          // slide the frame up as it shrinks so her face ends up dead centre in the circle
          tl.fromTo(q('.lay .m'), { yPercent: 0 }, { yPercent: -4.5, duration: 0.3, ease: 'power2.inOut' }, 0.05)
          tl.fromTo(q('.globe'), { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'power2.inOut' }, 0.08)
          tl.to(q('.veil'), { opacity: 0, duration: 0.2 }, 0.05)
        }}
      >
        <Globe scene="s-world" />
      </Scene>

      {/* 15. HAPPY BIRTHDAY */}
      <Scene
        id="s-hbd"
        h={380}
        layers={[
          { k: 'pink', from: 1.0, to: 1.08 },
          { k: 'balcony', from: 1.04, to: 1.14 },
        ]}
        blocks={[
          { m: 0, cls: 'huge', t: 'Happy Birthday, *Nankling Andrew.*' },
          { m: 1, cls: 'big', t: 'You mean the world to me, and I hope you know that.' },
        ]}
      >
        <Bokeh scene="s-hbd" count={22} />
      </Scene>

      {/* 16. CREDITS */}
      <Scene
        id="s-credits"
        h={420}
        tone="void"
        build={(tl, { q }) => {
          const roll = q('.roll')[0]
          tl.fromTo(
            roll,
            { y: () => window.innerHeight * 0.9 },
            { y: () => -(roll.offsetHeight + window.innerHeight * 0.05), duration: 0.84 },
            0.08
          )
        }}
      >
        <Bokeh scene="s-credits" count={30} />
        <div className="roll">
          {CREDITS.map(([role, name, sub]) => (
            <div className="cr" key={role}>
              <span className="mono role">{role}</span>
              <span className="nm">{name}</span>
              {sub && <span className="nm sm">{sub}</span>}
            </div>
          ))}
        </div>
      </Scene>

      {/* 17. REPLY */}
      <Scene id="s-reply" h={130} tone="void" last>
        <div className="orb" />
        <Reply />
      </Scene>
    </main>
  )
}
