/**
 * useGoogleBooks — NYT Books API implementation.
 * Cycles through NYT bestseller lists (fiction + nonfiction, current + past)
 * to surface high-quality, popular book club candidates.
 */
import { useState, useEffect, useRef, useCallback } from 'react'

const NYT_KEY  = '52oVi3cGqBfVVwvBSQvp4M1nGez3TLblD8e29bSOxrYqH3Rx'
const NYT_BASE = 'https://api.nytimes.com/svc/books/v3/lists'

// Each entry = one "Load More" press — fetches BOTH fiction + nonfiction for that date.
const DATE_SCHEDULE = [
  'current',
  '2025-06-01',
  '2025-01-01',
  '2024-07-01',
  '2024-01-01',
  '2023-07-01',
  '2023-01-01',
  '2022-07-01',
]

const FICTION_LIST    = 'combined-print-and-e-book-fiction'
const NONFICTION_LIST = 'combined-print-and-e-book-nonfiction'

const ROMANCE_PATTERN = /\bromance\b|\bfalling for\b|\bfake dating\b|\bsecond chance love\b|\bsmall.town love\b|\bheat level\b|\bsteamy\b|\blove story\b|\bsoulmates?\b/i

// Matches sequel indicators in title or description
const SEQUEL_PATTERN = /\b(book|vol\.?|volume|part|no\.?)\s*[2-9]\b|#[2-9]\b|\b(two|three|four|five|six|seven|eight|nine|ten)\b.{0,20}\b(book|novel|installment|volume|part)\b|\b(second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\s+(book|novel|installment|volume|part)\b|\bsequel\b/i

function isRomance(book) {
  const text = `${book.title} ${book.description}`
  return ROMANCE_PATTERN.test(text)
}

function isSequel(book) {
  const text = `${book.title} ${book.description}`
  return SEQUEL_PATTERN.test(text)
}

function normalizeBook(book, listName) {
  if (!book.title || !book.author) return null
  const isNonfiction = listName.includes('nonfiction')
  const isbn = book.primary_isbn13 || book.isbns?.[0]?.isbn13 || null
  return {
    id:          `nyt-${isbn || book.title.replace(/\W+/g, '-').toLowerCase()}`,
    title:       book.title,
    author:      book.author,
    genre:       isNonfiction ? 'Nonfiction' : 'Fiction',
    pages:       null,
    isbn,
    cover:       book.book_image || null,
    description: book.description || '',
    source:      'NYT Bestseller',
    vibe:        'light',
  }
}

export function useGoogleBooks({ genre, search, enabled = true }) {
  const [books, setBooks]     = useState([])
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [error, setError]     = useState(null)

  const idxRef      = useRef(0)
  const seenRef     = useRef(new Set())
  const loadingRef  = useRef(false)

  // Reset on filter change
  useEffect(() => {
    setBooks([])
    setHasMore(true)
    setError(null)
    idxRef.current     = 0
    seenRef.current    = new Set()
    loadingRef.current = false
  }, [genre, search])

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasMore || !enabled) return
    if (idxRef.current >= DATE_SCHEDULE.length) { setHasMore(false); return }

    loadingRef.current = true
    setLoading(true)
    setError(null)

    try {
      const date = DATE_SCHEDULE[idxRef.current++]

      // Fetch fiction + nonfiction in parallel
      const [ficRes, nfRes] = await Promise.all([
        fetch(`${NYT_BASE}/${date}/${FICTION_LIST}.json?api-key=${NYT_KEY}`),
        fetch(`${NYT_BASE}/${date}/${NONFICTION_LIST}.json?api-key=${NYT_KEY}`),
      ])

      const [ficData, nfData] = await Promise.all([ficRes.json(), nfRes.json()])

      const ficBooks = (ficData.results?.books || []).map(b => normalizeBook(b, FICTION_LIST))
      const nfBooks  = (nfData.results?.books  || []).map(b => normalizeBook(b, NONFICTION_LIST))

      // Interleave: fiction, nonfiction, fiction, nonfiction…
      const interleaved = []
      const len = Math.max(ficBooks.length, nfBooks.length)
      for (let i = 0; i < len; i++) {
        if (ficBooks[i]) interleaved.push(ficBooks[i])
        if (nfBooks[i])  interleaved.push(nfBooks[i])
      }

      const newBooks = interleaved
        .filter(Boolean)
        .filter(b => !isRomance(b) && !isSequel(b))
        .filter(b => {
          const key = b.title.toLowerCase()
          if (seenRef.current.has(key)) return false
          seenRef.current.add(key)
          return true
        })
        .filter(b => {
          if (!search?.trim()) return true
          const q = search.toLowerCase()
          return b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
        })

      setBooks(prev => [...prev, ...newBooks])
      setHasMore(idxRef.current < DATE_SCHEDULE.length)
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
