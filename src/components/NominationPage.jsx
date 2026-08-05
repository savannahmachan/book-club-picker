import { useState, useRef } from 'react'
import { ArrowLeft, Copy, Check, Loader2, ClipboardCopy } from 'lucide-react'
import BookCover from './BookCover'

function buildSlackMessage(book, note) {
  const month = new Date().toLocaleString('default', { month: 'long', year: 'numeric' })
  const lines = [
    `📚 *My Nomination — ${month} Book Club Pick*`,
    ``,
    `*${book.title}* by ${book.author}`,
    `${book.genre} · ${book.pages ? book.pages + ' pages · ' : ''}${book.vibe === 'light' ? '☀️ Light read' : '🌑 Dark & intense'}`,
    ``,
    book.description,
  ]
  if (note && note.trim()) {
    lines.push(``, `💬 *Why I'm nominating it:* ${note.trim()}`)
  }
  lines.push(``, `React ✅ if you'd also read this!`)
  return lines.join('\n')
}

function PencilDoodle() {
  return (
    <svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" aria-hidden>
      <rect x="13" y="2" width="6" height="22" rx="1" fill="none" stroke="#B91C1C" strokeWidth="1.5"/>
      <polygon points="13,24 19,24 16,30" fill="none" stroke="#B91C1C" strokeWidth="1.5" strokeLinejoin="round"/>
      <line x1="13" y1="6" x2="19" y2="6" stroke="#B91C1C" strokeWidth="1"/>
      <rect x="13" y="2" width="6" height="4" rx="1" fill="rgba(185,28,28,0.12)" stroke="#B91C1C" strokeWidth="1.5"/>
    </svg>
  )
}

const GENRE_INLINE = {
  'Literary Fiction':             { color: '#3B0764', border: '#6D28D9' },
  'Sci-Fi / Thriller':            { color: '#164E63', border: '#0E7490' },
  'Sci-Fi':                       { color: '#164E63', border: '#0E7490' },
  'Sci-Fi / Dystopia':            { color: '#1E1B4B', border: '#4338CA' },
  'Thriller':                     { color: '#7F1D1D', border: '#B91C1C' },
  'Thriller / Satire':            { color: '#7C2D12', border: '#EA580C' },
  'Literary Thriller':            { color: '#881337', border: '#E11D48' },
  'Historical Fiction':           { color: '#451A03', border: '#B45309' },
  'Historical Fiction / Mystery': { color: '#451A03', border: '#B45309' },
  'Historical Fiction / Thriller':{ color: '#451A03', border: '#B45309' },
  'Nonfiction / History':         { color: '#064E3B', border: '#059669' },
  'Nonfiction / Science':         { color: '#064E3B', border: '#059669' },
  'Nonfiction':                   { color: '#064E3B', border: '#059669' },
  'Fiction':                      { color: '#1E3A5F', border: '#2563EB' },
  'Memoir':                       { color: '#134E4A', border: '#0D9488' },
  'Contemporary Fiction':         { color: '#1E3A5F', border: '#2563EB' },
  'Mystery / Comedy':             { color: '#422006', border: '#CA8A04' },
  'Fantasy / Gothic':             { color: '#3B0764', border: '#9333EA' },
  'Literary Fiction / Dystopia':  { color: '#1E293B', border: '#475569' },
}
function genreInline(genre) {
  return GENRE_INLINE[genre] || { color: '#1C1917', border: '#78716C' }
}

/* ─── Share Card ──────────────────────────────────────────────────────────── */
function ShareCard({ book, coverSrc, setCoverSrc, cardRef }) {
  const gStyle = genreInline(book.genre)
  const desc   = book.description || ''

  function handleCoverError() { setCoverSrc(null) }

  return (
    <div
      ref={cardRef}
      style={{
        width: '100%',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: "'Lora', Georgia, serif",
        boxSizing: 'border-box',
        backgroundColor: '#FFFDF9',
        boxShadow: '0 6px 32px rgba(0,0,0,0.13)',
      }}
    >
      {/* Red left stripe */}
      <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: 7, background: '#B91C1C', zIndex: 1 }} />

      <div style={{ marginLeft: 7, padding: '22px 24px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>

        {/* ── Header ── */}
        <p style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 15, fontWeight: 800, color: '#B91C1C', marginBottom: 18, textTransform: 'uppercase', letterSpacing: '0.18em' }}>
          My Pick
        </p>

        {/* ── Cover + info + description ── */}
        <div style={{ display: 'flex', gap: 22 }}>

          {/* Cover */}
          <div style={{
            width: 200, flexShrink: 0,
            borderRadius: 2,
            overflow: 'hidden',
            boxShadow: '3px 3px 0 #E7E0D8, 4px 4px 14px rgba(0,0,0,0.2)',
            background: '#E7E0D8',
            alignSelf: 'stretch',
            minHeight: 280,
          }}>
            {coverSrc
              ? <img src={coverSrc} alt={book.title} onError={handleCoverError}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36 }}>📖</div>
            }
          </div>

          {/* Right column: title, author, genre, meta, description */}
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <p style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 28, fontWeight: 700, color: '#1C1917', lineHeight: 1.15, wordBreak: 'break-word' }}>
              {book.title}
            </p>
            <p style={{ fontFamily: "'Lora', Georgia, serif", fontStyle: 'italic', fontSize: 16, color: '#57534E' }}>
              {book.author}
            </p>
            <p style={{ fontFamily: "'Lora', Georgia, serif", fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: gStyle.color, fontWeight: 600 }}>
              {book.genre}
            </p>
            <p style={{ fontFamily: "'Lora', Georgia, serif", fontSize: 13, color: '#A8A29E' }}>
              {book.pages ? `${book.pages} pg · ` : ''}{book.vibe === 'light' ? '☀️ light' : '🌑 dark'}
            </p>
            {/* Thin rule */}
            <div style={{ height: 1, background: 'linear-gradient(90deg, #B91C1C66, #B91C1C11)', margin: '2px 0' }} />
            {/* Description */}
            <p style={{ fontFamily: "'Lora', Georgia, serif", fontSize: 13.5, lineHeight: 1.7, color: '#57534E' }}>
              {desc}
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}

/* ─── Main page ─────────────────────────────────────────────────────────── */
export default function NominationPage({ book, onBack }) {
  const [textCopied, setTextCopied] = useState(false)
  const [cardCopied, setCardCopied] = useState(false)
  const [saving, setSaving]         = useState(false)
  const [coverSrc, setCoverSrc]     = useState(null)
  const cardRef = useRef(null)

  const slackMessage = buildSlackMessage(book, '')

  async function handleCopyText() {
    try {
      await navigator.clipboard.writeText(slackMessage)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = slackMessage
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setTextCopied(true)
    setTimeout(() => setTextCopied(false), 2500)
  }

  async function handleCopyCard() {
    if (saving) return
    setSaving(true)
    let blobUrl = null
    try {
      const rawUrl = book.cover
        || (book.isbn ? `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg` : null)
      if (rawUrl) {
        try {
          const res  = await fetch(rawUrl)
          const blob = await res.blob()
          blobUrl    = URL.createObjectURL(blob)
          setCoverSrc(blobUrl)
          await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
        } catch { /* use original URL */ }
      }
      await document.fonts.ready
      const { default: html2canvas } = await import('html2canvas')
      const canvas = await html2canvas(cardRef.current, {
        scale: 2, useCORS: false, backgroundColor: null, logging: false,
      })
      const pngBlob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })])
        setCardCopied(true)
        setTimeout(() => setCardCopied(false), 3000)
      } else {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(pngBlob)
        a.download = `${book.title.replace(/[^a-z0-9]/gi, '_')}_book_club.png`
        a.click()
        URL.revokeObjectURL(a.href)
      }
    } catch (err) {
      console.error('Card copy failed:', err)
    } finally {
      if (blobUrl) {
        const rawUrl = book.cover || (book.isbn ? `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg` : null)
        URL.revokeObjectURL(blobUrl)
        setCoverSrc(rawUrl)
      }
      setSaving(false)
    }
  }

  return (
    <div className="max-w-xl mx-auto px-4 pb-20">

      {/* ── Back nav ── */}
      <div className="pt-8 mb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm transition hover:opacity-80"
          style={{ fontFamily: "'Lora', serif", fontSize: '0.85rem', color: 'var(--ink-muted)' }}
        >
          <ArrowLeft size={15} />
          back to the shelf
        </button>
      </div>

      {/* ── Heading ── */}
      <div className="mb-6">
        <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700, fontSize: '2rem', color: 'var(--ink)', lineHeight: 1.1 }}>
          My Nomination
        </h1>
      </div>

      {/* Hidden BookCover — resolves cover URL without displaying */}
      <div style={{ display: 'none' }}>
        <BookCover isbn={book.isbn} title={book.title} coverUrl={book.cover} size="md" onResolved={setCoverSrc} />
      </div>

      {/* ── Share card (full width, editable note inline) ── */}
      <div className="mb-6">
        <ShareCard
          book={book}
          coverSrc={coverSrc}
          setCoverSrc={setCoverSrc}
          cardRef={cardRef}
        />
      </div>

      {/* ── Action buttons ── */}
      <div className="flex flex-col gap-3">
        <button
          onClick={handleCopyCard}
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-sm transition hover:opacity-90 disabled:opacity-60"
          style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '1rem', fontWeight: 700, background: cardCopied ? '#15803D' : 'var(--red)', color: 'white', letterSpacing: '0.04em' }}
        >
          {saving
            ? <><Loader2 size={17} className="animate-spin" /> Generating…</>
            : cardCopied
              ? <><Check size={17} /> Card copied — paste into Slack!</>
              : <><ClipboardCopy size={17} /> Copy share card</>
          }
        </button>

        <button
          onClick={handleCopyText}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-sm border transition hover:opacity-80"
          style={{ fontFamily: "'Lora', serif", fontSize: '0.85rem', color: textCopied ? '#15803D' : 'var(--ink-muted)', borderColor: 'var(--rule)', background: 'var(--cream-card)' }}
        >
          {textCopied
            ? <><Check size={14} /> Copied!</>
            : <><Copy size={14} /> Copy plain text instead</>
          }
        </button>
      </div>

      <button
        onClick={onBack}
        className="w-full mt-4 py-3 rounded-sm transition hover:opacity-70"
        style={{ fontFamily: "'Lora', serif", fontSize: '0.85rem', color: 'var(--ink-muted)' }}
      >
        browse more books
      </button>
    </div>
  )
}
