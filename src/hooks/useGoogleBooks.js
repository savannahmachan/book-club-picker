/**
 * useGoogleBooks — Open Library Search API implementation.
 * Fetches recent (2012–present), popular, book-club-worthy titles.
 * Cover images use the `cover_i` ID → reliable HTTPS thumbnail.
 */
import { useState, useEffect, useRef, useCallback } from 'react'

const MAX = 20
const BASE = 'https://openlibrary.org/search.json'
const COVER = (id, size = 'M') => `https://covers.openlibrary.org/b/id/${id}-${size}.jpg`
const FIELDS = 'key,title,author_name,cover_i,number_of_pages_median,subject,first_publish_year'
const DESC_LIMIT = 280 // characters to show

async function fetchWorkDescription(workKey) {
  try {
    const res = await fetch(`https://openlibrary.org${workKey}.json`)
    if (!res.ok) return ''
    const data = await res.json()
    const raw = data.description
    const text = typeof raw === 'string' ? raw : raw?.value ?? ''
    // Strip markdown/links and trim to a readable length
    return text
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[\r\n]+/g, ' ')
      .trim()
      .slice(0, DESC_LIMIT) + (text.length > DESC_LIMIT ? '…' : '')
  } catch {
    return ''
  }
}

// Year range: recent enough to feel current, old enough to have settled popularity
const YEAR_RANGE = 'first_publish_year:[2012 TO 2026]'

// Per-genre search queries tuned for book-club-quality recent results
const GENRE_QUERY = {
  'Thriller':                       `thriller suspense novel ${YEAR_RANGE}`,
  'Thriller / Satire':              `thriller fiction satire ${YEAR_RANGE}`,
  'Literary Thriller':              `literary thriller psychological fiction ${YEAR_RANGE}`,
  'Sci-Fi':                         `science fiction novel ${YEAR_RANGE}`,
  'Sci-Fi / Thriller':              `science fiction thriller novel ${YEAR_RANGE}`,
  'Sci-Fi / Dystopia':              `dystopia science fiction novel ${YEAR_RANGE}`,
  'Literary Fiction':               `literary fiction novel award ${YEAR_RANGE}`,
  'Literary Fiction / Dystopia':    `literary fiction dystopia novel ${YEAR_RANGE}`,
  'Historical Fiction':             `historical fiction novel ${YEAR_RANGE}`,
  'Historical Fiction / Mystery':   `historical fiction mystery novel ${YEAR_RANGE}`,
  'Historical Fiction / Thriller':  `historical fiction thriller novel ${YEAR_RANGE}`,
  'Romance':                        `romance fiction contemporary novel ${YEAR_RANGE}`,
  'Romance / Comedy':               `romance comedy fiction novel ${YEAR_RANGE}`,
  'Romance / Contemporary':         `contemporary romance fiction novel ${YEAR_RANGE}`,
  'Contemporary Fiction':           `contemporary fiction novel ${YEAR_RANGE}`,
  'Memoir':                         `memoir biography nonfiction ${YEAR_RANGE}`,
  'Nonfiction':                     `popular nonfiction book ${YEAR_RANGE}`,
  'Nonfiction / History':           `history nonfiction popular ${YEAR_RANGE}`,
  'Nonfiction / Science':           `popular science nonfiction ${YEAR_RANGE}`,
  'Mystery / Comedy':               `mystery fiction humor novel ${YEAR_RANGE}`,
  'Fantasy / Gothic':               `fantasy fiction gothic novel ${YEAR_RANGE}`,
  'Fantasy / Romance':              `fantasy romance fiction novel ${YEAR_RANGE}`,
}

const DEFAULT_QUERY = `bestseller fiction novel book club ${YEAR_RANGE}`

function buildQ(genre, search) {
  if (search && search.trim()) {
    // For explicit search, add year range only if no year-like string already in query
    return search.trim()
  }
  return (genre && genre !== 'any' && GENRE_QUERY[genre])
    ? GENRE_QUERY[genre]
    : DEFAULT_QUERY
}

function normalizeDoc(doc) {
  if (!doc.cover_i) return null
  if (!doc.first_publish_year || doc.first_publish_year < 2010) return null

  const subject = (doc.subject || [])
    .find(s => s.length > 3 && s.length < 35 && !/^\d/.test(s))
    || 'Fiction'

  return {
    id: `ol-${doc.key}`,
    title: doc.title,
    author: (doc.author_name || ['Unknown'])[0],
    genre: subject,
    pages: doc.number_of_pages_median || null,
    isbn: null,
    cover: COVER(doc.cover_i),
    description: '',        // filled in async below
    workKey: doc.key,       // e.g. /works/OL123W — used for description fetch
    source: 'Open Library',
    vibe: 'light',
    year: doc.first_publish_year,
  }
}

export function useGoogleBooks({ genre, search, enabled = true }) {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [error, setError] = useState(null)

  const offsetRef = useRef(0)
  const loadingRef = useRef(false)

  // Reset on filter change
  useEffect(() => {
    setBooks([])
    setHasMore(true)
    setError(null)
    offsetRef.current = 0
    loadingRef.current = false
  }, [genre, search])

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasMore || !enabled) return
    loadingRef.current = true
    setLoading(true)
    setError(null)

    try {
      const q = buildQ(genre, search)
      const url = new URL(BASE)
      url.searchParams.set('q', q)
      url.searchParams.set('sort', 'editions')
      url.searchParams.set('limit', MAX)
      url.searchParams.set('offset', offsetRef.current)
      url.searchParams.set('fields', FIELDS)
      url.searchParams.set('lang', 'eng')

      const res = await fetch(url.toString())
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()

      const items = (data.docs || [])
        .map(normalizeDoc)
        .filter(Boolean)

      // 1. Add cards immediately (descriptions empty)
      setBooks(prev => {
        const seen = new Set(prev.map(b => b.title.toLowerCase()))
        return [...prev, ...items.filter(b => !seen.has(b.title.toLowerCase()))]
      })

      offsetRef.current += MAX
      const totalFound = data.numFound || 0
      setHasMore(items.length > 0 && offsetRef.current < Math.min(totalFound, 200))

      // 2. Fetch descriptions in parallel, then patch them into state
      const ids = items.map(b => b.id)
      Promise.all(items.map(b => fetchWorkDescription(b.workKey))).then(descs => {
        setBooks(prev => prev.map(book => {
          const idx = ids.indexOf(book.id)
          if (idx !== -1 && descs[idx]) return { ...book, description: descs[idx] }
          return book
        }))
      })
    } catch (e) {
      setError(e.message)
      setHasMore(false)
    } finally {
      loadingRef.current = false
      setLoading(false)
    }
  }, [genre, search, enabled, hasMore])

  return { books, loading, hasMore, loadMore, error }
}
