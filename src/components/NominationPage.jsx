import { useState, useRef } from 'react'
import { ArrowLeft, Copy, Check, Loader2, ClipboardCopy } from 'lucide-react'
import BookCover, { genreColor } from './BookCover'

function getMonthLabel() {
  return new Date().toLocaleString('default', { month: 'long', year: 'numeric' }).toUpperCase()
}

function buildSlackMessage(book, note) {
  const month = new Date().toLocaleString('default', { month: 'long', year: 'numeric' })
  const lines = [
    `📚 *My Nomination — ${month} Book Club Pick*`,
    ``,
    `*${book.title}* by ${book.author}`,
    `${book.genre} · ${book.pages} pages · ${book.vibe === 'light' ? '☀️ Light read' : '🌑 Dark & intense'}`,
    ``,
    book.description,
  ]
  if (note && note.trim()) {
    lines.push(``, `💬 *Why I'm nominating it:* ${note.trim()}`)
  }
  lines.push(``, `React ✅ if you'd also read this!`)
  return lines.join('\n')
}

// Pencil doodle SVG — original art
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

// Inline genre stamp colors for html2canvas (mirrors BookCover GENRE_STAMP)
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
  'Romance':                      { color: '#500724', border: '#DB2777' },
  'Romance / Comedy':             { color: '#500724', border: '#DB2777' },
  'Romance / Contemporary':       { color: '#500724', border: '#DB2777' },
  'Nonfiction / History':         { color: '#064E3B', border: '#059669' },
  'Nonfiction / Science':         { color: '#064E3B', border: '#059669' },
  'Nonfiction':                   { color: '#064E3B', border: '#059669' },
  'Memoir':                       { color: '#134E4A', border: '#0D9488' },
  'Contemporary Fiction':         { color: '#1E3A5F', border: '#2563EB' },
  'Mystery / Comedy':             { color: '#422006', border: '#CA8A04' },
  'Fantasy / Gothic':             { color: '#3B0764', border: '#9333EA' },
  'Fantasy / Romance':            { color: '#4A044E', border: '#C026D3' },
  'Literary Fiction / Dystopia':  { color: '#1E293B', border: '#475569' },
}
function genreInline(genre) {
  return GENRE_INLINE[genre] || { color: '#1C1917', border: '#78716C' }
}

/* ─── Share Card ─────────────────────────────────────────────────────────────
   Compact bookish card — cream, red left stripe, cover + text layout.
   Fixed 320×400 for a clean, paste-ready size.
──────────────────────────────────────────────────────────────────────────── */
function ShareCard({ book, note, coverSrc, setCoverSrc, cardRef }) {
  const gStyle = genreInline(book.genre)
  const desc = book.description || ''

  // Open Library returns a silent 1×1 GIF for missing covers — onError won't fire.
  // Check naturalWidth on both load and error to catch it.
  function handleCoverLoad(e) {
    if (e.target.naturalWidth <= 1) setCoverSrc(null)
  }
  function handleCoverError() {
    setCoverSrc(null)
  }

  return (
    <div
      ref={cardRef}
      style={{
        width: 380,
        position: 'relative',
        overflow: 'hidden',
        fontFamily: "'Lora', Georgia, serif",
        boxSizing: 'border-box',
        backgroundColor: '#FFFDF9',
      }}
    >
      {/* Red left stripe — inset border so it spans full height */}
      <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: 5, background: '#B91C1C', zIndex: 1 }} />

      <div style={{ marginLeft: 5, padding: '14px 16px 14px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>

        {/* ── Header ── */}
        <p style={{
          fontFamily: "'Caveat', cursive",
          fontSize: 14,
          fontWeight: 700,
          color: '#B91C1C',
          marginBottom: 12,
        }}>
          📚 My Pick
        </p>

        {/* ── Cover + info ── */}
        <div style={{ display: 'flex', gap: 14, marginBottom: 12, flex: '0 0 auto' }}>

          {/* Cover */}
          <div style={{
            width: 90, height: 130, flexShrink: 0,
            borderRadius: 2,
            overflow: 'hidden',
            boxShadow: '2px 2px 0 #E7E0D8, 3px 3px 10px rgba(0,0,0,0.18)',
            background: '#E7E0D8',
          }}>
            {coverSrc
              ? <img
                  src={coverSrc}
                  alt={book.title}
                  onLoad={handleCoverLoad}
                  onError={handleCoverError}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>📖</div>
            }
          </div>

          {/* Text block */}
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <p style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: 16,
              fontWeight: 700,
              color: '#1C1917',
              lineHeight: 1.25,
              wordBreak: 'break-word',
            }}>
              {book.title}
            </p>

            <p style={{ fontFamily: "'Lora', Georgia, serif", fontStyle: 'italic', fontSize: 11, color: '#57534E' }}>
              {book.author}
            </p>

            <div style={{
              display: 'inline-block',
              alignSelf: 'flex-start',
              border: `1px solid ${gStyle.border}`,
              color: gStyle.color,
              fontSize: 7.5,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              padding: '2px 6px',
              borderRadius: 2,
              fontFamily: "'Lora', Georgia, serif",
            }}>
              {book.genre}
            </div>

            <p style={{ fontFamily: "'Lora', Georgia, serif", fontSize: 10, color: '#A8A29E' }}>
              {book.pages ? `${book.pages} pg` : ''}{book.pages ? ' · ' : ''}{book.vibe === 'light' ? '☀️ light' : '🌑 dark'}
            </p>
          </div>
        </div>

        {/* Thin red rule */}
        <div style={{ height: 1, background: 'linear-gradient(90deg, #B91C1C99, #B91C1C22)', marginBottom: 10, flex: '0 0 auto' }} />

        {/* ── Description ── */}
        <div>
          <p style={{
            fontFamily: "'Lora', Georgia, serif",
            fontSize: 10.5,
            lineHeight: 1.6,
            color: '#57534E',
            marginBottom: note && note.trim() ? 8 : 0,
          }}>
            {desc}
          </p>

          {note && note.trim() && (
            <p style={{
              fontFamily: "'Caveat', cursive",
              fontSize: 12,
              color: '#B91C1C',
              fontStyle: 'italic',
              lineHeight: 1.4,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}>
              ✏️ "{note.trim()}"
            </p>
          )}
        </div>

      </div>
    </div>
  )
}

/* ─── Main page ─────────────────────────────────────────────────────────── */
export default function NominationPage({ book, onBack }) {
  const [note, setNote]               = useState('')
  const [textCopied, setTextCopied]   = useState(false)
  const [cardCopied, setCardCopied]   = useState(false)
  const [saving, setSaving]           = useState(false)
  // coverSrc starts null — filled in by the BookCover component once it resolves
  const [coverSrc, setCoverSrc]       = useState(null)
  const cardRef = useRef(null)

  const slackMessage = buildSlackMessage(book, note)

  // ── Copy plain text ──────────────────────────────────────────────────────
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

  // ── Copy share card as image ─────────────────────────────────────────────
  async function handleCopyCard() {
    if (saving) return
    setSaving(true)
    let blobUrl = null
    try {
      // 1. Pre-fetch cover as blob URL to avoid CORS tainting the canvas
      const rawUrl = book.cover
        || (book.isbn ? `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg` : null)
      if (rawUrl) {
        try {
          const res = await fetch(rawUrl)
          const blob = await res.blob()
          blobUrl = URL.createObjectURL(blob)
          setCoverSrc(blobUrl)
          // Give React two frames to re-render with the blob URL
          await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
        } catch { /* proceed with original URL */ }
      }

      // 2. Wait for fonts, then capture
      await document.fonts.ready
      const { default: html2canvas } = await import('html2canvas')
      const canvas = await html2canvas(cardRef.current, {
        scale: 2,
        useCORS: false,
        backgroundColor: null,
        logging: false,
      })

      // 3. Try clipboard first (no download needed), fall back to download
      const pngBlob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })])
        setCardCopied(true)
        setTimeout(() => setCardCopied(false), 3000)
      } else {
        // Fallback: download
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
        URL.revokeObjectURL(blobUrl)
        const rawUrl = book.cover || (book.isbn ? `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg` : null)
        setCoverSrc(rawUrl)
      }
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 pb-20">

      {/* ── Back nav ─────────────────────────── */}
      <div className="pt-8 mb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm transition hover:opacity-80"
          style={{ fontFamily: "'Caveat', cursive", fontSize: '1rem', color: 'var(--ink-muted)' }}
        >
          <ArrowLeft size={15} />
          back to the shelf
        </button>
      </div>

      {/* ── Page heading ─────────────────────── */}
      <div className="mb-7">
        <div className="flex items-center gap-2 mb-1">
          <PencilDoodle />
          <h1 style={{ fontFamily: "'Caveat', cursive", fontWeight: 700, fontSize: '2.4rem', color: 'var(--ink)', lineHeight: 1.1 }}>
            My Nomination
          </h1>
        </div>
        <p style={{ fontFamily: "'Lora', serif", fontStyle: 'italic', fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
          Add a note, copy the share card, and paste it straight into Slack.
        </p>
      </div>

      {/* ── Book preview ─────────────────────── */}
      <div
        className="rounded-sm p-5 flex gap-5 mb-7"
        style={{ background: 'var(--cream-card)', borderLeft: '5px solid var(--red)', boxShadow: '3px 3px 0 var(--rule)' }}
      >
        <div className="flex-shrink-0">
          <BookCover isbn={book.isbn} title={book.title} coverUrl={book.cover} size="lg" onResolved={setCoverSrc} />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="leading-tight mb-1" style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: '1.25rem', color: 'var(--ink)' }}>
            {book.title}
          </h2>
          <p className="mb-3" style={{ fontFamily: "'Lora', serif", fontStyle: 'italic', fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
            {book.author}
          </p>
          <span className={`stamp ${genreColor(book.genre)} mb-3 inline-block`}>{book.genre}</span>
          <div className="flex items-center gap-2 mb-3 text-xs" style={{ fontFamily: "'Lora', serif", color: 'var(--ink-faint)' }}>
            <span>{book.pages} pages</span>
            <span>·</span>
            <span>{book.vibe === 'light' ? '☀️ light' : '🌑 dark'}</span>
          </div>
          <p className="text-sm leading-relaxed line-clamp-4" style={{ fontFamily: "'Lora', serif", color: 'var(--ink-muted)' }}>
            {book.description}
          </p>
        </div>
      </div>

      {/* ── Note field ───────────────────────── */}
      <div className="mb-8">
        <label className="block mb-2" style={{ fontFamily: "'Caveat', cursive", fontSize: '1.15rem', fontWeight: 700, color: 'var(--ink)' }}>
          Why are you nominating it?{' '}
          <span style={{ fontWeight: 400, color: 'var(--ink-faint)' }}>(optional)</span>
        </label>
        <textarea
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder="e.g. short, everyone's heard of it, the movie exists for backup…"
          rows={3}
          className="w-full rounded-sm border px-4 py-3 text-sm focus:outline-none focus:ring-2 resize-none ruled-bg"
          style={{ fontFamily: "'Lora', serif", borderColor: 'var(--rule)', background: 'var(--cream)', color: 'var(--ink)', '--tw-ring-color': 'var(--red)' }}
        />
      </div>

      {/* ── Share card preview ───────────────── */}
      <div className="mb-6">
        <p className="mb-3" style={{ fontFamily: "'Caveat', cursive", fontSize: '1.1rem', fontWeight: 700, color: 'var(--ink)' }}>
          Your share card
        </p>

        {/* Centered card preview */}
        <div className="flex justify-center">
          <div style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.15)', display: 'inline-block' }}>
            <ShareCard book={book} note={note} coverSrc={coverSrc} setCoverSrc={setCoverSrc} cardRef={cardRef} />
          </div>
        </div>
      </div>

      {/* ── Action buttons ───────────────────── */}
      <div className="flex flex-col gap-3">

        {/* Primary: Copy card as image */}
        <button
          onClick={handleCopyCard}
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-sm transition hover:opacity-90 disabled:opacity-60"
          style={{ fontFamily: "'Caveat', cursive", fontSize: '1.2rem', fontWeight: 700, background: cardCopied ? '#15803D' : 'var(--red)', color: 'white', letterSpacing: '0.02em' }}
        >
          {saving
            ? <><Loader2 size={17} className="animate-spin" /> Generating…</>
            : cardCopied
              ? <><Check size={17} /> Card copied — paste into Slack!</>
              : <><ClipboardCopy size={17} /> Copy share card</>
          }
        </button>

        {/* Secondary: Copy plain text */}
        <button
          onClick={handleCopyText}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-sm border transition hover:opacity-80"
          style={{ fontFamily: "'Lora', serif", fontSize: '0.85rem', color: textCopied ? '#15803D' : 'var(--ink-muted)', borderColor: 'var(--rule)', background: 'transparent' }}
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
        style={{ fontFamily: "'Caveat', cursive", fontSize: '1rem', color: 'var(--ink-muted)' }}
      >
        browse more books
      </button>
    </div>
  )
}
