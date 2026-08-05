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
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        {/* Modal header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <BookOpen size={18} className="text-amber-500" />
            Add your own book
          </h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition">
            <X size={18} />
          </button>
        </div>

        {/* Search */}
        <div className="p-5">
          <form onSubmit={handleSearch} className="flex gap-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
              <input
                ref={inputRef}
                type="text"
                autoFocus
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search by title or author…"
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white text-sm font-semibold rounded-xl transition"
            >
              {loading ? <Loader2 size={15} className="animate-spin" /> : 'Search'}
            </button>
          </form>

          {error && (
            <p className="text-sm text-red-500 mb-4">{error}</p>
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
    <div className="flex gap-3 p-3 rounded-xl border border-gray-100 hover:border-amber-200 hover:bg-amber-50 transition">
      <div className="flex-shrink-0 w-12 h-16 rounded overflow-hidden shadow-sm bg-amber-100 flex items-center justify-center">
        {coverUrl && !imgError ? (
          <img
            src={coverUrl}
            alt={book.title}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <BookOpen size={16} className="text-amber-400" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900 line-clamp-1">{book.title}</p>
        <p className="text-xs text-gray-500 mb-0.5">{book.author}</p>
        {book.pages && <p className="text-xs text-gray-400">{book.pages} pages</p>}
      </div>
      <div className="flex-shrink-0 flex items-center">
        <button
          onClick={() => onNominate(book)}
          className="text-xs font-semibold text-amber-600 hover:text-amber-700 border border-amber-300 hover:border-amber-400 px-3 py-1.5 rounded-lg transition"
        >
          Nominate
        </button>
      </div>
    </div>
  )
}
