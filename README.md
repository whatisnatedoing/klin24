# For Klin

A scroll-driven birthday film. React + Vite, GSAP ScrollTrigger, Lenis.

## Run it

```bash
npm install
npm run dev        # local preview
npm run build      # outputs dist/
```

## Deploy (Vercel)

1. Push this folder to a GitHub repo (private is fine).
2. Import it in Vercel. Framework preset: Vite. Build command `npm run build`, output `dist`.
3. Add the two environment variables below once the reply box is connected.
4. On the 24th, open the link on a real phone (iPhone and Android) and play it through once with sound.

## Where things live

| What | Where |
| --- | --- |
| Name, date, runtime, volume, voice-note file | `src/data/config.js` |
| Every scene, in order, with the letter text | `src/components/Film.jsx` |
| Scene engine (timelines, crossfades, dolly) | `src/components/Scene.jsx` |
| Colours, type, layout | `src/styles.css` |
| Which photo or clip is which, and where her face sits when cropped | `src/data/manifest.js` |
| Photos, clips, song | `public/media/` |

## Adding the voice notes

1. Export the compilation as an MP3 (mono, 96 kbps is plenty) and drop it in `public/media/`.
2. In `src/data/config.js`, set `voice: 'voicenotes.mp3'`.

It plays during the "I love listening to you" scene and quietly ducks the song while it does.

## Reply box (Supabase)

Her reply is saved to the `replies` table in your Supabase project. The page can only add rows (it cannot read any), so nobody can read replies through the page.
The URL and publishable key are in `src/data/config.js`. To read her reply: Supabase dashboard > Table Editor > `replies`.
The table and its rules are in `supabase.sql`.
