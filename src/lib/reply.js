// Sends her reply to a Supabase table. Until VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are set
// (see README), it only simulates success so the page can be previewed safely.
const URL_ = import.meta.env.VITE_SUPABASE_URL
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

export const replyLive = Boolean(URL_ && KEY)

export async function sendReply(message) {
  if (!replyLive) {
    await new Promise((r) => setTimeout(r, 900))
    console.info('[preview] reply box is not connected yet; nothing was sent.')
    return { ok: true, preview: true }
  }
  const res = await fetch(`${URL_}/rest/v1/replies`, {
    method: 'POST',
    headers: {
      apikey: KEY,
      Authorization: `Bearer ${KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({ message }),
  })
  if (!res.ok) throw new Error('send failed')
  return { ok: true }
}
