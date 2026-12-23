// Things you may want to change in one place.
export const CONFIG = {
  name: 'Nankling',
  fullName: 'Nankling Andrew',
  from: 'Nate',
  // Set to a filename in /public/media once the voice-note compilation is added, e.g. 'voicenotes.mp3'
  voice: null,
  musicVolume: 0.72,

  // Where her reply goes. The publishable key is meant to be public; the table only lets the page ADD rows.
  supabaseUrl: 'https://dsxnwvnppygsefqujosb.supabase.co',
  supabaseKey: 'sb_publishable_ytfGpLdp2laBvg_5-ygKyg_EwLAiCyG',

  gate: {
    title: 'For Klin',
    hint: 'Sound on, and scroll slowly.',
    btn: 'Open',
  },
  reply: {
    title: 'Write back to me.',
    hint: "Anything at all. I'll read every word.",
    placeholder: 'Write here…',
    send: 'Send',
    sending: 'Sending',
    sent: "It's with me now.",
    sentHint: 'Thank you, Klin. Happy birthday.',
    error: "That didn't go through. Try once more?",
  },
}
