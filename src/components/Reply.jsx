import { useState } from 'react'
import { sendReply } from '../lib/reply.js'
import { CONFIG } from '../data/config.js'

export function Reply() {
  const C = CONFIG.reply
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

  if (state === 'sent') {
    return (
      <div className="reply sent">
        <h2>{C.sent}</h2>
        <p className="hint2">{C.sentHint}</p>
      </div>
    )
  }

  return (
    <div className="reply">
      <h2>{C.title}</h2>
      <p className="hint2">{C.hint}</p>
      <form onSubmit={submit}>
        <textarea
          data-lenis-prevent
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={C.placeholder}
          maxLength={4000}
          aria-label="Your reply"
        />
        {state === 'error' && <p className="err">{C.error}</p>}
        <button className="sendbtn" type="submit" disabled={!text.trim() || state === 'sending'}>
          {state === 'sending' ? C.sending : C.send}
        </button>
      </form>
    </div>
  )
}
