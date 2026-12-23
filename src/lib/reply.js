// Sends her reply to the Supabase table `replies` (insert-only for the public key).
// Publishable keys (sb_publishable_...) are not JWTs, so only the `apikey` header is sent.
import { CONFIG } from '../data/config.js'

const URL_ = CONFIG.supabaseUrl || import.meta.env.VITE_SUPABASE_URL
const KEY = CONFIG.supabaseKey || import.meta.env.VITE_SUPABASE_ANON_KEY

export async function sendReply(message) {
  const res = await fetch(`${URL_}/rest/v1/replies`, {
    method: 'POST',
    headers: {
      apikey: KEY,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({ message }),
  })
  if (!res.ok) throw new Error('send failed')
  return { ok: true }
}
