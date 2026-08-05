import { useState, useRef } from 'react'
import { Search, X, Loader2, BookOpen } from 'lucide-react'

async function searchOpenLibrary(query) {
  const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=8&fields=key,title,author_name,number_of_pages_median,subject,isbn,cover_i`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Search failed')
  const data = await res.json()
  return (data.docs || []).map(doc => ({
    id: doc.key,
    title: doc.title,
    author: (doc.author_name || ['Unknown'])[0],
    pages: doc.number_of_pages_median || null,
    isbn: (doc.isbn || [])[0] || null,
    coverId: doc.cover_i || null,
    genre: (doc.subject || [])[0] || 'Fiction',
    description: '',
    source: 'Custom Nomination',
    vibe: 'light',
  }))
}

export default function CustomBookModal({ onClose, onNominate }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const inputRef = useRef(null)

  async function handleSearch(e) {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    setError(null)
    try {
      const books = await searchOpenLibrary(query)
      setResults(books)
      if (books.length === 0) setError('No books found. Try a different title or author.')
    } catch {
      setError('Search failed. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 p-4 pt-16 overflow-y-auto">
      <div className="rounded-sm shadow-2xl w-full max-w-lg" style={{ background: 'var(--cream-card)' }}>
        {/* Modal header */}
        <div className="flex items-center justify-between p-5" style={{ borderBottom: '1px solid var(--rule)' }}>
          <h2 className="flex items-center gap-2" style={{ fontFamily: "'Caveat', cursive", fontSize: '1.4rem', fontWeight: 700, color: 'var(--ink)' }}>
            <BookOpen size={18} style={{ color: 'var(--red)' }} />
            Add your own book
          </h2>
          <button onClick={onClose} className="p-1 rounded transition hover:opacity-60" style={{ color: 'var(--ink-faint)' }}>
            <X size={18} />
          </button>
        </div>

        {/* Search */}
        <div className="p-5">
          <form onSubmit={handleSearch} className="flex gap-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2" size={15} style={{ color: 'var(--ink-faint)' }} />
              <input
                ref={inputRef}
                type="text"
                autoFocus
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search by title or author…"
                className="w-full pl-9 pr-4 py-2.5 rounded-sm border text-sm focus:outline-none focus:ring-2"
                style={{
                  fontFamily: "'Lora', serif",
                  borderColor: 'var(--rule)',
                  background: 'var(--cream)',
                  color: 'var(--ink)',
                  '--tw-ring-color': 'var(--red)',
                }}
              />
            </div>
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="px-4 py-2.5 disabled:opacity-40 transition"
              style={{
                fontFamily: "'Caveat', cursive",
                fontSize: '1rem',
                fontWeight: 700,
                background: 'var(--red)',
                color: 'white',
                borderRadius: '3px',
              }}
            >
              {loading ? <Loader2 size={15} className="animate-spin" /> : 'Search'}
            </button>
          </form>

          {error && (
            <p className="text-sm mb-4" style={{ fontFamily: "'Caveat', cursive", color: 'var(--red)' }}>{error}</p>
          )}

          {/* Results */}
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {results.map(book => (
              <SearchResultCard key={book.id} book={book} onNominate={onNominate} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function SearchResultCard({ book, onNominate }) {
  const [imgError, setImgError] = useState(false)
  const coverUrl = book.coverId
    ? `https://covers.openlibrary.org/b/id/${book.coverId}-M.jpg`
    : book.isbn
    ? `https://covers.openlibrary.org/b/isbn/${book.isbn}-M.jpg`
    : null

  return (
    <div
      className="flex gap-3 p-3 rounded-sm border transition"
      style={{ borderColor: 'var(--rule)', background: 'var(--cream)' }}
    >
      <div className="flex-shrink-0 w-12 h-16 rounded-sm overflow-hidden shadow-sm flex items-center justify-center" style={{ background: 'var(--rule)' }}>
        {coverUrl && !imgError ? (
          <img src={coverUrl} alt={book.title} className="w-full h-full object-cover" onError={() => setImgError(true)} />
        ) : (
          <BookOpen size={16} style={{ color: 'var(--ink-faint)' }} />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="line-clamp-1" style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: '0.85rem', color: 'var(--ink)' }}>{book.title}</p>
        <p className="italic" style={{ fontFamily: "'Lora', serif", fontSize: '0.75rem', color: 'var(--ink-muted)' }}>{book.author}</p>
        {book.pages && <p style={{ fontFamily: "'Caveat', cursive", fontSize: '0.8rem', color: 'var(--ink-faint)' }}>{book.pages} pages</p>}
      </div>
      <div className="flex-shrink-0 flex items-center">
        <button
          onClick={() => onNominate(book)}
          className="px-3 py-1.5 rounded-sm border transition hover:opacity-80"
          style={{ fontFamily: "'Caveat', cursive", fontSize: '0.9rem', fontWeight: 700, color: 'var(--red)', borderColor: 'var(--red)' }}
        >
          Nominate
        </button>
      </div>
    </div>
  )
}
