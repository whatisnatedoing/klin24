import { useState } from 'react'
import { sendReply } from '../lib/reply.js'

export function Reply() {
  const [text, setText] = useState('')
  const [state, setState] = useState('idle') // idle | sending | sent | error

  const submit = async (e) => {
    e.preventDefault()
    const message = text.trim()
    if (!message || state === 'sending') return
    setState('sending')
    try {
      await sendReply(message)
      setState('sent')
    } catch {
      setState('error')
    }
  }

  return (
    <div className="reply">
      {state === 'sent' ? (
        <div className="sent">
          <div className="tick">
            <svg viewBox="0 0 24 24">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </div>
          <h2>Delivered.</h2>
          <p>It's with me now. Happy birthday, Klin.</p>
        </div>
      ) : (
        <>
          <h2>Say something back.</h2>
          <p className="hint2">Anything at all. It comes straight to me.</p>
          <form onSubmit={submit}>
            <textarea
              data-lenis-prevent
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write here…"
              maxLength={4000}
              aria-label="Your reply"
            />
            {state === 'error' && <p className="err">That didn't go through. Try once more?</p>}
            <button className="sendbtn" type="submit" disabled={!text.trim() || state === 'sending'}>
              {state === 'sending' ? 'Sending' : 'Send'}
            </button>
          </form>
        </>
      )}
    </div>
  )
}
