import { useState, useMemo } from 'react'
import { Search, Plus, BookOpen, SlidersHorizontal, X } from 'lucide-react'
import books from '../books.json'
import BookCover, { genreColor } from './BookCover'
import CustomBookModal from './CustomBookModal'

const ALL_GENRES = [...new Set(books.map(b => b.genre))].sort()
const LENGTH_FILTERS = [
  { label: 'Any length', value: 'any' },
  { label: 'Short (< 250 pages)', value: 'short' },
  { label: 'Medium (250–400)', value: 'medium' },
  { label: 'Long (400+)', value: 'long' },
]
const VIBE_FILTERS = [
  { label: 'Any vibe', value: 'any' },
  { label: '☀️ Light reads', value: 'light' },
  { label: '🌑 Dark & intense', value: 'dark' },
]

function lengthMatch(pages, filter) {
  if (filter === 'any') return true
  if (filter === 'short') return pages < 250
  if (filter === 'medium') return pages >= 250 && pages <= 400
  if (filter === 'long') return pages > 400
  return true
}

export default function CatalogPage({ onNominate }) {
  const [search, setSearch] = useState('')
  const [genre, setGenre] = useState('any')
  const [length, setLength] = useState('any')
  const [vibe, setVibe] = useState('any')
  const [showFilters, setShowFilters] = useState(false)
  const [showCustomModal, setShowCustomModal] = useState(false)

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

  const activeFilterCount = [
    genre !== 'any', length !== 'any', vibe !== 'any'
  ].filter(Boolean).length

  function clearFilters() {
    setGenre('any')
    setLength('any')
    setVibe('any')
    setSearch('')
  }

  return (
    <div className="max-w-6xl mx-auto px-4 pb-16">
      {/* Header */}
      <header className="py-8 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <BookOpen className="text-amber-600" size={28} />
          <h1 className="text-3xl font-bold text-gray-900">Book Club Picker</h1>
        </div>
        <p className="text-gray-500 text-sm">
          Browse the catalog, find a book you'd love, and nominate it to the group.
        </p>
      </header>

      {/* Search + Filter bar */}
      <div className="mb-6 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            placeholder="Search by title or author…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <X size={14} />
            </button>
          )}
        </div>
        <button
          onClick={() => setShowFilters(v => !v)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium shadow-sm transition ${
            showFilters || activeFilterCount > 0
              ? 'bg-amber-500 text-white border-amber-500'
              : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
          }`}
        >
          <SlidersHorizontal size={15} />
          Filters
          {activeFilterCount > 0 && (
            <span className="bg-white text-amber-600 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
              {activeFilterCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setShowCustomModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm transition"
        >
          <Plus size={15} />
          Add your own
        </button>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="mb-6 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">Genre</label>
            <select
              value={genre}
              onChange={e => setGenre(e.target.value)}
              className="w-full text-sm rounded-lg border border-gray-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              <option value="any">All genres</option>
              {ALL_GENRES.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">Length</label>
            <select
              value={length}
              onChange={e => setLength(e.target.value)}
              className="w-full text-sm rounded-lg border border-gray-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              {LENGTH_FILTERS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">Vibe</label>
            <select
              value={vibe}
              onChange={e => setVibe(e.target.value)}
              className="w-full text-sm rounded-lg border border-gray-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              {VIBE_FILTERS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
            </select>
          </div>
          {activeFilterCount > 0 && (
            <div className="flex items-end">
              <button onClick={clearFilters} className="text-sm text-amber-600 hover:underline whitespace-nowrap">
                Clear all
              </button>
            </div>
          )}
        </div>
      )}

      {/* Results count */}
      <p className="text-xs text-gray-400 mb-4">
        {filtered.length} book{filtered.length !== 1 ? 's' : ''} found
      </p>

      {/* Book grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <BookOpen size={40} className="mx-auto mb-3 opacity-40" />
          <p className="font-medium">No books match your filters.</p>
          <button onClick={clearFilters} className="mt-2 text-sm text-amber-600 hover:underline">Clear filters</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(book => (
            <BookCard key={book.id} book={book} onNominate={onNominate} />
          ))}
        </div>
      )}

      {showCustomModal && (
        <CustomBookModal
          onClose={() => setShowCustomModal(false)}
          onNominate={(book) => {
            setShowCustomModal(false)
            onNominate(book)
          }}
        />
      )}
    </div>
  )
}

function BookCard({ book, onNominate }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
      <div className="flex gap-4 p-4 flex-1">
        <div className="flex-shrink-0">
          <BookCover isbn={book.isbn} title={book.title} size="md" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="font-bold text-gray-900 text-sm leading-snug mb-0.5 line-clamp-2">{book.title}</h2>
          <p className="text-gray-500 text-xs mb-2">{book.author}</p>
          <span className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium mb-2 ${genreColor(book.genre)}`}>
            {book.genre}
          </span>
          <div className="flex items-center gap-2 text-xs text-gray-400 mb-2">
            <span>{book.pages} pages</span>
            <span>·</span>
            <span>{book.vibe === 'light' ? '☀️ Light' : '🌑 Dark'}</span>
          </div>
          <p className={`text-xs text-gray-500 leading-relaxed ${expanded ? '' : 'line-clamp-3'}`}>
            {book.description}
          </p>
          {book.description.length > 120 && (
            <button
              onClick={() => setExpanded(v => !v)}
              className="text-xs text-amber-600 hover:underline mt-0.5"
            >
              {expanded ? 'Show less' : 'Read more'}
            </button>
          )}
          {book.source && (
            <p className="text-xs text-gray-300 mt-2 italic">{book.source}</p>
          )}
        </div>
      </div>
      <div className="px-4 pb-4">
        <button
          onClick={() => onNominate(book)}
          className="w-full bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold py-2.5 rounded-xl transition"
        >
          Nominate this book
        </button>
      </div>
    </div>
  )
}
