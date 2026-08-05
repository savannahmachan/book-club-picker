import { useState, useMemo, useEffect, useRef } from 'react'
import { Search, Plus, X, SlidersHorizontal, Loader2 } from 'lucide-react'
import books from '../books.json'
import BookCover, { genreColor } from './BookCover'
import CustomBookModal from './CustomBookModal'
import { useGoogleBooks } from '../hooks/useGoogleBooks'

const ALL_GENRES = [...new Set(books.map(b => b.genre))].sort()
const LENGTH_FILTERS = [
  { label: 'Any length', value: 'any' },
  { label: 'Short  (< 250 pages)', value: 'short' },
  { label: 'Medium  (250–400)', value: 'medium' },
  { label: 'Long  (400+)', value: 'long' },
]
const VIBE_FILTERS = [
  { label: 'Any vibe', value: 'any' },
  { label: '☀️  Light reads', value: 'light' },
  { label: '🌑  Dark & intense', value: 'dark' },
]

function lengthMatch(pages, filter) {
  if (filter === 'any') return true
  if (filter === 'short') return pages < 250
  if (filter === 'medium') return pages >= 250 && pages <= 400
  if (filter === 'long') return pages > 400
  return true
}

// Inline SVG scribble-underline for the header
function ScribbleUnderline() {
  return (
    <svg viewBox="0 0 260 10" xmlns="http://www.w3.org/2000/svg" className="w-full max-w-xs mt-1" aria-hidden>
      <path
        d="M2 6 C20 2, 40 9, 65 5 C90 1, 110 8, 135 5 C160 2, 180 8, 200 5 C220 2, 240 7, 258 5"
        fill="none"
        stroke="#B91C1C"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

// Tiny book doodle SVG (original)
function BookDoodle({ className = '' }) {
  return (
    <svg viewBox="0 0 28 24" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden>
      <rect x="2" y="2" width="11" height="20" rx="1.5" fill="none" stroke="#B91C1C" strokeWidth="1.5"/>
      <rect x="15" y="2" width="11" height="20" rx="1.5" fill="none" stroke="#B91C1C" strokeWidth="1.5"/>
      <line x1="7" y1="7" x2="10" y2="7" stroke="#B91C1C" strokeWidth="1" strokeLinecap="round"/>
      <line x1="7" y1="10" x2="10" y2="10" stroke="#B91C1C" strokeWidth="1" strokeLinecap="round"/>
      <line x1="20" y1="7" x2="23" y2="7" stroke="#B91C1C" strokeWidth="1" strokeLinecap="round"/>
      <line x1="20" y1="10" x2="23" y2="10" stroke="#B91C1C" strokeWidth="1" strokeLinecap="round"/>
    </svg>
  )
}

export default function CatalogPage({ onNominate }) {
  const [search, setSearch] = useState('')
  const [genre, setGenre] = useState('any')
  const [length, setLength] = useState('any')
  const [vibe, setVibe] = useState('any')
  const [showFilters, setShowFilters] = useState(false)
  const [showCustomModal, setShowCustomModal] = useState(false)
  const [discoverEnabled, setDiscoverEnabled] = useState(false)

  // Curated static books
  const filtered = useMemo(() => {
    return books.filter(b => {
      const matchSearch = !search ||
        b.title.toLowerCase().includes(search.toLowerCase()) ||
        b.author.toLowerCase().includes(search.toLowerCase())
      const matchGenre = genre === 'any' || b.genre === genre
      const matchLength = lengthMatch(b.pages, length)
      const matchVibe = vibe === 'any' || b.vibe === vibe
      return matchSearch && matchGenre && matchLength && matchVibe
    })
  }, [search, genre, length, vibe])

  // Live Google Books feed
  const { books: liveBooks, loading: liveLoading, hasMore, loadMore, error: liveError } =
    useGoogleBooks({ genre, search, enabled: discoverEnabled })

  // Keep a stable ref to loadMore so the observer doesn't need to re-mount on every render
  const loadMoreRef = useRef(loadMore)
  useEffect(() => { loadMoreRef.current = loadMore }, [loadMore])

  // When the user clicks "Discover More", trigger the first load immediately.
  // The IntersectionObserver won't re-fire because the sentinel is already in view.
  useEffect(() => {
    if (discoverEnabled) loadMoreRef.current()
  }, [discoverEnabled])

  const sentinelRef = useRef(null)
  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) loadMoreRef.current() },
      { rootMargin: '300px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, []) // mount once — always calls latest loadMore via ref

  const activeFilterCount = [genre !== 'any', length !== 'any', vibe !== 'any'].filter(Boolean).length

  function clearFilters() {
    setGenre('any'); setLength('any'); setVibe('any'); setSearch('')
  }

  return (
    <div className="max-w-6xl mx-auto px-4 pb-20">

      {/* ── Header ─────────────────────────────── */}
      <header className="pt-10 pb-8 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <BookDoodle className="w-7 h-6 opacity-80" />
          <span className="tape">August Pick</span>
          <BookDoodle className="w-7 h-6 opacity-80 scale-x-[-1]" />
        </div>
        <h1
          className="text-5xl sm:text-6xl mt-3 mb-0 leading-none"
          style={{ fontFamily: "'Caveat', cursive", fontWeight: 700, color: 'var(--ink)' }}
        >
          Book Club Picker
        </h1>
        <div className="flex justify-center">
          <ScribbleUnderline />
        </div>
        <p
          className="mt-4 text-base italic"
          style={{ fontFamily: "'Lora', serif", color: 'var(--ink-muted)' }}
        >
          Browse the shelf, find your next obsession, nominate it to the group.
        </p>
      </header>

      {/* ── Search + controls ──────────────────── */}
      <div className="mb-5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2" size={15} style={{ color: 'var(--ink-faint)' }} />
          <input
            type="text"
            placeholder="Search by title or author…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-9 py-2.5 rounded-sm border text-sm focus:outline-none focus:ring-2"
            style={{
              fontFamily: "'Lora', serif",
              background: 'var(--cream-card)',
              borderColor: 'var(--rule)',
              color: 'var(--ink)',
              '--tw-ring-color': 'var(--red)',
            }}
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--ink-faint)' }}>
              <X size={14} />
            </button>
          )}
        </div>

        <button
          onClick={() => setShowFilters(v => !v)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-sm border text-sm font-semibold transition"
          style={{
            fontFamily: "'Lora', serif",
            fontSize: '0.875rem',
            background: showFilters || activeFilterCount > 0 ? 'var(--red)' : 'var(--cream-card)',
            borderColor: showFilters || activeFilterCount > 0 ? 'var(--red)' : 'var(--rule)',
            color: showFilters || activeFilterCount > 0 ? 'white' : 'var(--ink)',
          }}
        >
          <SlidersHorizontal size={15} />
          Filters
          {activeFilterCount > 0 && (
            <span className="rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold"
              style={{ background: 'white', color: 'var(--red)' }}>
              {activeFilterCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setShowCustomModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-sm border text-sm font-medium transition"
          style={{
            fontFamily: "'Lora', serif",
            fontSize: '0.875rem',
            background: 'var(--cream-card)',
            borderColor: 'var(--rule)',
            color: 'var(--ink)',
          }}
        >
          <Plus size={15} />
          Add your own
        </button>
      </div>

      {/* ── Filter panel ───────────────────────── */}
      {showFilters && (
        <div
          className="mb-6 p-4 rounded-sm border flex flex-col sm:flex-row gap-4"
          style={{
            background: 'var(--cream-card)',
            borderColor: 'var(--rule)',
            borderLeft: '3px solid var(--red)',
          }}
        >
          {[
            { label: 'Genre', value: genre, setter: setGenre, options: [{ value: 'any', label: 'All genres' }, ...ALL_GENRES.map(g => ({ value: g, label: g }))] },
            { label: 'Length', value: length, setter: setLength, options: LENGTH_FILTERS },
            { label: 'Vibe', value: vibe, setter: setVibe, options: VIBE_FILTERS },
          ].map(({ label, value, setter, options }) => (
            <div key={label} className="flex-1">
              <label
                className="block text-xs font-semibold mb-1.5 uppercase tracking-widest"
                style={{ fontFamily: "'Lora', serif", color: 'var(--red)', fontSize: '0.65rem', letterSpacing: '0.1em' }}
              >
                {label}
              </label>
              <select
                value={value}
                onChange={e => setter(e.target.value)}
                className="w-full text-sm rounded-sm border px-3 py-2 focus:outline-none focus:ring-2"
                style={{
                  fontFamily: "'Lora', serif",
                  borderColor: 'var(--rule)',
                  background: 'var(--cream)',
                  color: 'var(--ink)',
                  '--tw-ring-color': 'var(--red)',
                }}
              >
                {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          ))}
          {activeFilterCount > 0 && (
            <div className="flex items-end">
              <button
                onClick={clearFilters}
                className="text-xs hover:underline whitespace-nowrap"
                style={{ fontFamily: "'Lora', serif", color: 'var(--red)' }}
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── Curated grid ───────────────────────── */}
      {filtered.length === 0 && liveBooks.length === 0 ? (
        <div className="text-center py-20" style={{ color: 'var(--ink-faint)' }}>
          <p style={{ fontFamily: "'Lora', serif", fontStyle: 'italic', fontSize: '1rem' }}>Nothing on this shelf…</p>
          <button onClick={clearFilters} className="mt-2 text-xs hover:underline" style={{ color: 'var(--red)', fontFamily: "'Lora', serif" }}>
            Clear filters
          </button>
        </div>
      ) : (
        <>
          {/* Curated books — no divider label */}
          {filtered.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
              {filtered.map(book => <BookCard key={book.id} book={book} onNominate={onNominate} />)}
            </div>
          )}

          {/* ── Discover More button / live feed ── */}
          {!discoverEnabled ? (
            <div className="flex justify-center py-8">
              <button
                onClick={() => setDiscoverEnabled(true)}
                className="flex items-center gap-3 px-8 py-4 rounded-sm border-2 transition-all hover:scale-[1.02]"
                style={{
                  fontFamily: "'Caveat', cursive",
                  fontSize: '1.3rem',
                  fontWeight: 700,
                  color: 'var(--red)',
                  borderColor: 'var(--red)',
                  background: 'var(--cream-card)',
                  letterSpacing: '0.02em',
                }}
              >
                <span style={{ fontSize: '1.4rem' }}>📚</span>
                Discover More Books
                <span style={{ fontSize: '1.1rem', opacity: 0.6 }}>↓</span>
              </button>
            </div>
          ) : (
            <>
              {liveBooks.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {liveBooks.map(book => <BookCard key={book.id} book={book} onNominate={onNominate} />)}
                </div>
              )}

              {/* Scroll sentinel for subsequent pages */}
              <div ref={sentinelRef} className="py-6 flex justify-center">
                {liveLoading && (
                  <div className="flex items-center gap-2" style={{ color: 'var(--ink-faint)', fontFamily: "'Lora', serif", fontStyle: 'italic', fontSize: '0.85rem' }}>
                    <Loader2 size={15} className="animate-spin" />
                    Loading more books…
                  </div>
                )}
                {liveError && (
                  <p style={{ fontFamily: "'Lora', serif", fontStyle: 'italic', fontSize: '0.8rem', color: 'var(--ink-faint)' }}>
                    Couldn't load more — check your connection.
                  </p>
                )}
                {!liveLoading && !hasMore && liveBooks.length > 0 && (
                  <p style={{ fontFamily: "'Lora', serif", fontStyle: 'italic', fontSize: '0.8rem', color: 'var(--ink-faint)' }}>
                    — end of shelf —
                  </p>
                )}
              </div>
            </>
          )}
        </>
      )}

      {showCustomModal && (
        <CustomBookModal
          onClose={() => setShowCustomModal(false)}
          onNominate={(book) => { setShowCustomModal(false); onNominate(book) }}
        />
      )}
    </div>
  )
}


function BookCard({ book, onNominate }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <article
      className="card-shadow rounded-sm flex flex-col transition-all duration-150 cursor-default"
      style={{ background: 'var(--cream-card)', borderLeft: '4px solid var(--red)' }}
    >
      <div className="flex gap-4 p-4 flex-1">
        <div className="flex-shrink-0 pt-1">
          <BookCover isbn={book.isbn} title={book.title} coverUrl={book.cover} size="md" />
        </div>
        <div className="flex-1 min-w-0">
          {/* Title */}
          <h2
            className="leading-snug mb-0.5"
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 700,
              fontSize: '0.95rem',
              color: 'var(--ink)',
            }}
          >
            {book.title}
          </h2>
          {/* Author */}
          <p
            className="mb-2"
            style={{ fontFamily: "'Lora', serif", fontStyle: 'italic', fontSize: '0.78rem', color: 'var(--ink-muted)' }}
          >
            {book.author}
          </p>

          {/* Genre stamp */}
          <span className={`stamp ${genreColor(book.genre)} mb-2 inline-block`} style={{ fontFamily: "'Lora', serif", fontStyle: 'normal', fontSize: '0.65rem', letterSpacing: '0.06em' }}>
            {book.genre}
          </span>

          {/* Meta */}
          <div
            className="flex items-center gap-2 mb-2 text-xs"
            style={{ fontFamily: "'Lora', serif", color: 'var(--ink-faint)' }}
          >
            <span>{book.pages} pages</span>
            <span>·</span>
            <span>{book.vibe === 'light' ? '☀️ light' : '🌑 dark'}</span>
          </div>

          {/* Description */}
          <p
            className={`text-xs leading-relaxed ${expanded ? '' : 'line-clamp-3'}`}
            style={{ fontFamily: "'Lora', serif", color: 'var(--ink-muted)' }}
          >
            {book.description}
          </p>
          {book.description.length > 120 && (
            <button
              onClick={() => setExpanded(v => !v)}
              className="hover:underline mt-0.5 text-xs"
              style={{ fontFamily: "'Lora', serif", color: 'var(--red)' }}
            >
              {expanded ? 'less ↑' : 'more ↓'}
            </button>
          )}

        </div>
      </div>

      {/* Nominate button */}
      <div className="px-4 pb-4">
        <button
          onClick={() => onNominate(book)}
          className="btn-nominate w-full"
        >
          Nominate this book →
        </button>
      </div>
    </article>
  )
}
