import { useState } from 'react'

// ─── Genre stamp colours ──────────────────────────────────────────────────────
const GENRE_STAMP = {
  'Literary Fiction':             'text-violet-800',
  'Sci-Fi / Thriller':            'text-cyan-800',
  'Sci-Fi':                       'text-cyan-800',
  'Thriller':                     'text-red-800',
  'Thriller / Satire':            'text-orange-800',
  'Historical Fiction':           'text-amber-900',
  'Historical Fiction / Mystery': 'text-amber-900',
  'Historical Fiction / Thriller':'text-amber-900',
  'Romance':                      'text-pink-800',
  'Romance / Comedy':             'text-pink-800',
  'Romance / Contemporary':       'text-pink-800',
  'Nonfiction / History':         'text-emerald-800',
  'Nonfiction / Science':         'text-emerald-800',
  'Nonfiction':                   'text-emerald-800',
  'Memoir':                       'text-teal-800',
  'Contemporary Fiction':         'text-blue-800',
  'Mystery / Comedy':             'text-yellow-800',
  'Fantasy / Gothic':             'text-purple-800',
  'Literary Fiction / Dystopia':  'text-slate-700',
  'Sci-Fi / Dystopia':            'text-indigo-800',
  'Literary Thriller':            'text-rose-800',
  'Fantasy / Romance':            'text-fuchsia-800',
}
export function genreColor(genre) {
  return GENRE_STAMP[genre] || 'text-stone-700'
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
const SIZE = { sm: 'w-20 h-28', md: 'w-28 h-40', lg: 'w-40 h-56' }
const OL   = (id, sz = 'L') => `https://covers.openlibrary.org/b/id/${id}-${sz}.jpg`
const OL_ISBN = (isbn, sz = 'L') => `https://covers.openlibrary.org/b/isbn/${isbn}-${sz}.jpg`

// ISBN-13 → ISBN-10 (978-prefix only)
function toIsbn10(isbn13) {
  if (!isbn13 || isbn13.length !== 13 || !isbn13.startsWith('978')) return null
  const d = isbn13.slice(3, 12)
  let s = 0
  for (let i = 0; i < 9; i++) s += parseInt(d[i]) * (10 - i)
  const c = (11 - (s % 11)) % 11
  return d + (c === 10 ? 'X' : String(c))
}

const PLACEHOLDER_W = 1

// ─── Source sequence ──────────────────────────────────────────────────────────
// direct (OL by-id URL already known)  →  ol-isbn13  →  ol-isbn10  →  done
function buildSources(isbn, coverUrl) {
  const list = []
  // API-sourced books already have a reliable OL by-id URL
  if (coverUrl?.includes('covers.openlibrary.org/b/id/')) {
    list.push({ key: 'direct', url: coverUrl.replace(/-[SML]\.jpg$/, '-L.jpg') })
  }
  if (isbn) {
    list.push({ key: 'ol13', url: OL_ISBN(isbn) })
    const isbn10 = toIsbn10(isbn)
    if (isbn10) list.push({ key: 'ol10', url: OL_ISBN(isbn10) })
  }
  return list
}

// ─── Component ───────────────────────────────────────────────────────────────
export default function BookCover({ isbn, coverUrl, title, size = 'md', onResolved }) {
  const sources = buildSources(isbn, coverUrl)
  const [idx, setIdx] = useState(0)

  const current = sources[idx]

  // All sources exhausted — show nothing
  if (!current) return null

  function advance() {
    setIdx(i => i + 1)
  }

  function handleLoad(e) {
    if (e.target.naturalWidth <= PLACEHOLDER_W) { advance(); return }
    onResolved?.(e.target.src)
  }

  return (
    <img
      key={current.url}
      src={current.url}
      alt={`Cover of ${title}`}
      className={`${SIZE[size] ?? SIZE.md} rounded-sm flex-shrink-0 object-cover`}
      style={{ boxShadow: '2px 2px 6px rgba(0,0,0,0.18)' }}
      onLoad={handleLoad}
      onError={advance}
    />
  )
}
